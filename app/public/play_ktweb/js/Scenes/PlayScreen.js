kg.scenes.PlayScreen = kg.scenes.GameScreen.extend(
{
    _current_map_number : 0,
    _character : null,
    _layers : null,
    _move_bit_map : null,
    _move_bit_map_find_patch : null,
    _attack_bit_map : null,
    _bit_map_width : 0,
    _bit_map_height : 0,
    map_content_size : null,
    window_size : null,
    _map_objects : null,
    _enemies : null,
    _interface : null,
    _black_pixel : null,
    _on_pause : false,

    _last_found_map_object : null,
    _last_found_enemy : null,
    
    ctor : function ()
    {
        var self = this, map_params, map_sp;

        this._super();

        this._current_map_number = kg.db.f.get_character_value("map_number");
        map_params = kg.obj_params.get_map_params(this._current_map_number);

        map_sp = new cc.Sprite(kg.scenes.PlayScreen.getCurrentBgMapPatch());
        map_sp.setAnchorPoint(0, 0);

        this.map_content_size = map_sp.getContentSize();
        this.window_size = cc.director.getWinSize();
        this.create_layers(this.map_content_size, this.window_size);

        this._layers["floor"].addChild(map_sp);

        this._move_bit_map = new kg.ctors.BoolBitMap();
        this._move_bit_map.initFromEncodedTxt(
            cc.loader.getRes(kg.scenes.PlayScreen.getCurrentMoveMapPatch())
        );
        if (!this._move_bit_map.is_init()) throw "Move map error";

        this._move_bit_map_find_patch = new kg.ctors.BoolBitMap();
        this._move_bit_map_find_patch.initFromEncodedTxt(
            cc.loader.getRes(kg.scenes.PlayScreen.getCurrentMoveMapFPPatch())
        );
        if (!this._move_bit_map_find_patch.is_init()) throw "Move map fp error";

        this._attack_bit_map = new kg.ctors.BoolBitMap();
        this._attack_bit_map.initFromEncodedTxt(
            cc.loader.getRes(kg.scenes.PlayScreen.getCurrentAttackMapPatch())
        );
        if (!this._attack_bit_map.is_init()) throw "Attack map error";

        if (
            !(
                this._move_bit_map_find_patch._width > 0
                && this._move_bit_map_find_patch._height > 0
                && this._move_bit_map_find_patch._width === this._attack_bit_map._width
                && this._move_bit_map_find_patch._height === this._attack_bit_map._height
            )
        ) throw "Maps size is 0 or size don't match";

        this._bit_map_width = this._move_bit_map_find_patch._width;
        this._bit_map_height = this._move_bit_map_find_patch._height;

        this._character = new kg.ctors.Character(this);
        this._character.setPosition(
            kg.db.f.get_character_value("pos_x"),
            kg.db.f.get_character_value("pos_y")
        );
        this._layers["char_and_enemies"].addChild(this._character, 10);

        this._black_pixel = new cc.Sprite(res.black_pixel_png);
        this._black_pixel.setAnchorPoint(0, 0.5);
        this._black_pixel.setVisible(false);
        this._layers["char_and_enemies"].addChild(this._black_pixel, 9);

        this._enemies = [];
        this._map_objects = [];

        kg.db.f.get_enemies_on_map(this._current_map_number).forEach(function (en_db_par)
        {
            var obj = new kg.ctors.Enemy(en_db_par, self);
            obj.setPosition(en_db_par.x, en_db_par.y);
            self._layers["char_and_enemies"].addChild(obj, 10);
            self._enemies.push(obj);
        });

        kg.db.f.get_weapons_on_map(this._current_map_number).forEach(function (wp_db_par)
        {
            var obj = new kg.ctors.MapWeapon(kg.obj_params.get_weapon_params(wp_db_par.code));
            obj.setPosition(wp_db_par.x, wp_db_par.y);
            obj.set_db_id(wp_db_par.id);
            self._layers["objects"].addChild(obj);
            self._map_objects.push(obj);
        });

        kg.db.f.get_bullets_on_map(this._current_map_number).forEach(function (bl_db_par)
        {
            var obj = new kg.ctors.MapBullets(kg.obj_params.get_bullet_params(bl_db_par.code), bl_db_par.count);
            obj.setPosition(bl_db_par.x, bl_db_par.y);
            obj.set_db_id(bl_db_par.id);
            self._layers["objects"].addChild(obj);
            self._map_objects.push(obj);
        });

        kg.db.f.get_simple_objects_on_map(this._current_map_number).forEach(function (so_db_par)
        {
            var obj = null;
            /* Какой то косяк с кодами, но неохота разбираться. Исправлю напрямую. */
            if (so_db_par.type === "HEALTH_POTION")
                obj = new kg.ctors.MapHealthPotion(kg.obj_params.get_health_potion_map_params(so_db_par.code));
            if (obj)
            {
                obj.setPosition(so_db_par.x, so_db_par.y);
                obj.set_db_id(so_db_par.id);
                self._layers["objects"].addChild(obj);
                self._map_objects.push(obj);
            }
        });

        map_params.transitions.forEach(function (par)
        {
            var obj = kg.factory.create_map_transition(par);
            obj.setPosition(par.pos_x, par.pos_y);
            self._layers["objects"].addChild(obj);
            self._map_objects.push(obj);
        });

        this._interface = new kg.ctors.Interface(this._layers["interface"], this._character);

        this.set_layers_position();
        this.scheduleUpdate();
    },

    /**
     * Инициализация слоев.
     * @param {cc.Size} map_content_size
     * @param {cc.Size} window_content_size
     */
    create_layers : function (map_content_size, window_content_size)
    {
        var self = this, z = 0, position;
        this._layers = {};
        ["floor", "objects", "char_and_enemies", "interface"].forEach(function (name)
        {
            var obj = new cc.Layer();
            obj.setAnchorPoint(0, 0);
            obj.setPosition(0, 0);
            obj.ignoreAnchorPointForPosition(false);
            obj.setContentSize(name === "interface" ? window_content_size : map_content_size);
            self.addChild(obj, z++);
            self._layers[name] = obj;
        });
        // Отцентрируем слои в окне программы. Если их размер меньше окна, то их положение больше не изменится.
        position = cc.p(
            (window_content_size.width - map_content_size.width) / 2,
            (window_content_size.height - map_content_size.height) / 2
        );
        this._layers["floor"].setPosition(position);
        this._layers["objects"].setPosition(position);
        this._layers["char_and_enemies"].setPosition(position);
    },

    /**
     * Возвращает тип объекта под указанной точке.
     * @param {cc.Point} click_point - точка в координатах окна canvas.
     * @return {string}
     */
    getPointType : function (click_point)
    {
        var map_point, x, y, i, psum = kg.utils.summPoints, pmul = kg.utils.mulPoint;

        this._last_found_map_object = null;
        this._last_found_enemy = null;

        map_point = psum(click_point, pmul(this._layers["floor"].getPosition(), -1));
        x = Math.floor(map_point.x + 0.5);
        y = Math.floor(map_point.y + 0.5);

        if (
            x >= 0 && x < this._bit_map_width
            && y >= 0 && y < this._bit_map_height
            && !this._move_bit_map.at(x, y)
        ) {
            for (i in this._enemies)
                if (this._enemies[i].is_intersect_with_point(map_point))
                {
                    this._last_found_enemy = this._enemies[i];
                    return "ENEMY";
                }
            for (i in this._map_objects)
                if (this._map_objects[i].is_intersect_with_point(map_point))
                {
                    this._last_found_map_object = this._map_objects[i];
                    return "OBJECT";
                }
            if (this._character.is_intersect_with_point(map_point))
                return "CHARACTER";

            return "ACCESSIBLE";
        }

        return "NOT_ACCESSIBLE";
    },

    getLastFoundMapObject : function ()
    {
        return this._last_found_map_object;
    },

    getLastFoundEnemy : function ()
    {
        return this._last_found_enemy;
    },

    getLayersPos : function ()
    {
        return this._layers["floor"].getPosition();
    },

    /**
     * Установка позиции слоев, что бы персонаж был как можно ближе к середине игрового окна.
     */
    set_layers_position : function ()
    {
        var mcs = this.map_content_size, ws = this.window_size, layers = this._layers,
            character = this._character, min_layers_x, layers_pos_x, min_layers_y, layer_pos_y;

        if (mcs.width > ws.width)
        {
            min_layers_x = ws.width - mcs.width;
            layers_pos_x = ws.width / 2 - character.getPositionX();
            if (layers_pos_x > 0) layers_pos_x = 0;
            else if (layers_pos_x < min_layers_x) layers_pos_x = min_layers_x;
            layers["floor"].setPositionX(layers_pos_x);
            layers["objects"].setPositionX(layers_pos_x);
            layers["char_and_enemies"].setPositionX(layers_pos_x);
        }
        if (mcs.height > ws.height)
        {
            min_layers_y = ws.height - mcs.height;
            layer_pos_y = ws.height / 2 - character.getPositionY();
            if (layer_pos_y > 0) layer_pos_y = 0;
            else if (layer_pos_y < min_layers_y) layer_pos_y = min_layers_y;
            layers["floor"].setPositionY(layer_pos_y);
            layers["objects"].setPositionY(layer_pos_y);
            layers["char_and_enemies"].setPositionY(layer_pos_y);
        }
    },

    onCharacterDead : function ()
    {
        this.set_pause(true);
        this.pause();
        kg.utils.preloadAndRun(
            kg.res_arr.deadScreen,
            function () {
                return new cc.TransitionFade(0.5, new kg.scenes.DeadScreen(), cc.color(0, 0, 0));
            }
        );
    },

    onPauseGame : function ()
    {
        this.set_pause(true);
        cc.director.pushScene(new kg.scenes.PauseScreen());
    },

    /**
     * Метод вызывается каждый кадр. this доступен.
     * @param {float} delta
     */
    update : function (delta)
    {
        var character = this._character;
        if (!this._on_pause)
        {
            character.check_move_and_attack(delta);
            this._enemies.forEach(function (obj) {obj.check_move_and_attack(delta);});
            this._map_objects.forEach(function (obj) {obj.check_touch(character);});
            this.set_layers_position();
        }
    },

    set_pause : function (is_pause)
    {
        this._on_pause = is_pause;
        if (is_pause)
        {
            this._enemies.forEach(function (obj) {obj._current_weapon.pause();});
            this._character._current_weapon.pause();
        }
        else {
            this._enemies.forEach(function (obj) {obj._current_weapon.resume();});
            this._character._current_weapon.resume();
        }
    },

    onEnterTransitionDidFinish : function ()
    {
        var self = this;

        this._super();

        kg.inputManager.additional_callbacks.keyPressed = function(code, event)
        {
            if (code === kg.keys_codes.ESC)
            {
                self.onPauseGame();
            }
            else if (code === kg.keys_codes.C)
            {
                if (self._interface.is_char_window_visible())
                {
                    self.set_pause(false);
                    self._interface.hide_char_window();
                }
                else {
                    self. set_pause(true);
                    self._interface.show_char_window();
                }
            }
        };

        kg.inputManager.additional_callbacks.mouseDown = function (event)
        {
            if (event.getButton() === cc.EventMouse.BUTTON_LEFT)
                self._interface.on_mouse_click(kg.inputManager.get_mouse_pos());
        };

        if (this._on_pause) this.set_pause(false);
    },

    deleteMapObject : function (obj)
    {
        var index = this._map_objects.indexOf(obj);
        if (index >= 0)
        {
            obj.delete_self_from_db();
            this._layers["objects"].removeChild(obj);
            this._map_objects.splice(index, 1);
        }
    },

    addMapObject : undefined,

    updateInterface : function ()
    {
        this._interface.update();
    },

    on_attack : function (actor)
    {
        var cw = actor._current_weapon, degree_to_rad = kg.utils.degree_to_rad,
            psum = kg.utils.summPoints, pmul = kg.utils.mulPoint, i, en, angle, direction,
            start_point, distance, current_point, damage, int_x, int_y, char_angle,
            char_direction, accuracy, angle_deflection, temp, line_end_point,
            show_after_while;

        if (cw._type === "MELEE")
        {
            angle = degree_to_rad(actor.get_rotate_angle());
            direction = cc.p(Math.cos(angle), -Math.sin(angle));
            start_point = psum(actor.getPosition(), pmul(direction, 25));
            distance = cw._radius;
            current_point = cc.p(start_point.x, start_point.y);
            damage = Math.floor(cw._base_damage * (1 + actor.get_strength() / 10));

            while (distance > 0)
            {
                int_x = Math.floor(current_point.x);
                int_y = Math.floor(current_point.y);

                if (this._attack_bit_map.is_inside(int_x, int_y))
                {
                    if (this._attack_bit_map.at(int_x, int_y)) break;

                    if (actor === this._character)
                    {
                        for (i in this._enemies)
                        {
                            en = this._enemies[i];
                            if (en.is_intersect_with_point(current_point))
                            {
                                if (en.get_current_hp() > damage)
                                {
                                    en.add_damage(damage);
                                }
                                else {
                                    this._character.add_xp(en.get_xp_price());
                                    actor.on_target_dead();
                                    en.remove_self_from_db();
                                    this._layers["char_and_enemies"].removeChild(en, true);
                                    this._enemies.splice(i, 1);
                                }
                                distance = -1;
                                break;
                            }
                        }
                    }
                    else {
                        if (this._character.is_intersect_with_point(current_point))
                        {
                            if (this._character.get_current_hp() > damage)
                            {
                                this._character.add_damage(damage);
                            }
                            else {
                                this._enemies.forEach(function (obj) {obj._current_weapon.pause();});
                                this._character._current_weapon.pause();
                                this.pause();
                                this.onCharacterDead();
                            }
                            break;
                        }
                    }
                }
                else {
                    break;
                }
                current_point = psum(current_point, pmul(direction, 2));
                distance -= 2;
            }
        }
        else if (cw._type === "FIRE")
        {
            char_angle = degree_to_rad(actor.get_rotate_angle());
            char_direction = cc.p(Math.cos(char_angle), -Math.sin(char_angle));
            start_point = psum(actor.getPosition(), pmul(char_direction, 27));

            accuracy = actor.get_accuracy();
            angle_deflection = 0;
            if (accuracy < 30)
            {
                temp = 30 - accuracy;
                angle_deflection = Math.random() * temp - temp / 2;

            }
            angle = degree_to_rad(actor.get_rotate_angle() + angle_deflection);
            direction = cc.p(Math.cos(angle), -Math.sin(angle));

            distance = cw._radius - 2;

            damage = cw._base_damage;
            if (accuracy >= 30) damage = damage * (1 + (accuracy - 29) / 10) + 0.5;
            damage = Math.floor(damage);

            current_point = cc.p(start_point.x, start_point.y);
            line_end_point = cc.p(start_point.x, start_point.y);
            show_after_while = true;

            while (distance > 0)
            {
                int_x = Math.floor(current_point.x);
                int_y = Math.floor(current_point.y);

                if (this._attack_bit_map.is_inside(int_x, int_y))
                {
                    if (this._attack_bit_map.at(int_x, int_y)) break;

                    if (actor === this._character)
                    {
                        for (i in this._enemies)
                        {
                            en = this._enemies[i];
                            if (en.is_intersect_with_point(current_point))
                            {
                                if (en.get_current_hp() > damage)
                                {
                                    en.add_damage(damage);
                                }
                                else {
                                    this._character.add_xp(en.get_xp_price());
                                    actor.on_target_dead();
                                    en.remove_self_from_db();
                                    this._layers["char_and_enemies"].removeChild(en, true);
                                    this._enemies.splice(i, 1);
                                }
                                this.show_bullet_line(start_point, line_end_point);
                                show_after_while = false;

                                distance = -1;
                                break;
                            }
                        }
                    }
                    else {
                        if (this._character.is_intersect_with_point(current_point))
                        {
                            if (this._character.get_current_hp() > damage)
                            {
                                this._character.add_damage(damage);
                            }
                            else {
                                this.show_bullet_line(start_point, line_end_point);
                                show_after_while = false;

                                this._enemies.forEach(function (obj) {obj._current_weapon.pause();});
                                this._character._current_weapon.pause();
                                this.pause();
                                this.onCharacterDead();
                            }
                            break;
                        }
                    }
                }
                else {
                    break;
                }

                line_end_point = cc.p(current_point.x, current_point.y);
                current_point = psum(current_point, pmul(direction, 2));
                distance -= 2;
            }

            if (show_after_while) this.show_bullet_line(start_point, line_end_point);
        }
    },

    isIntersectMapActorWithMoveObstructions : function (actor)
    {
        var x, y, i, en, is_intersect_two_bitmaps = kg.utils.is_intersect_two_bitmaps,
            character = this._character;

        if (actor)
        {
            x = Math.floor(actor.getPositionX() + 0.5);
            y = Math.floor(actor.getPositionY() + 0.5);
            if (this._move_bit_map_find_patch.at(x, y)) return true;

            for (i in this._enemies)
            {
                en = this._enemies[i];
                if (
                    en !== actor
                    && is_intersect_two_bitmaps(en.get_left_bottom_bit_map_point(), en._bit_map,
                        actor.get_left_bottom_bit_map_point(), actor._bit_map)
                )
                    return true;
            }

            if (
                actor !== character
                && is_intersect_two_bitmaps(character.get_left_bottom_bit_map_point(), character._bit_map,
                    actor.get_left_bottom_bit_map_point(), actor._bit_map)
            )
                return true;
        }

        return false;
    },

    show_bullet_line : function (start, end)
    {
        var bp = this._black_pixel;
        bp.setScaleX(kg.utils.getDistance(start, end));
        bp.setRotation(kg.utils.get_angle_of_vector(kg.utils.getVector(start, end)));
        bp.setPosition(start);
        bp.setVisible(true);
        bp.runAction(cc.sequence(
            cc.delayTime(0.03),
            cc.hide()
        ));
    }
});

/**
 * Возврат пути к файлу текущей карты.
 * @return {string}
 */
kg.scenes.PlayScreen.getCurrentBgMapPatch = function ()
{
    return kg.maps_templ_bg.replace("#MAP_NUMBER#", kg.db.f.get_character_value("map_number") + "");
};

/**
 * Возврат пути к файлу текущей карты атаки.
 * @return {string}
 */
kg.scenes.PlayScreen.getCurrentAttackMapPatch = function ()
{
    return kg.maps_templ_attack.replace("#MAP_NUMBER#", kg.db.f.get_character_value("map_number") + "");
};

/**
 * Возврат пути к файлу текущей карты движения.
 * @return {string}
 */
kg.scenes.PlayScreen.getCurrentMoveMapPatch = function ()
{
    return kg.maps_templ_move.replace("#MAP_NUMBER#", kg.db.f.get_character_value("map_number") + "");
};

/**
 * Возврат пути к файлу текущей карты движения (поиска пути).
 * @return {string}
 */
kg.scenes.PlayScreen.getCurrentMoveMapFPPatch = function ()
{
    return kg.maps_templ_move_fp.replace("#MAP_NUMBER#", kg.db.f.get_character_value("map_number") + "");
};

/**
 * Добавление в массив требуемых ресурсов файлов для текущей карты.
 * @return {Array}
 */
kg.scenes.PlayScreen.getNeedRes = function ()
{
    var result = kg.utils.copyDataObject(kg.res_arr.playScreen);
    result.push(kg.scenes.PlayScreen.getCurrentBgMapPatch());
    result.push(kg.scenes.PlayScreen.getCurrentAttackMapPatch());
    result.push(kg.scenes.PlayScreen.getCurrentMoveMapPatch());
    result.push(kg.scenes.PlayScreen.getCurrentMoveMapFPPatch());
    return result;
};
