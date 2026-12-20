kg.ctors.MapActor = cc.Node.extend(
{
    _base_speed : 0,
    _main_screen : null,
    _bit_map : null,
    _bit_map_width : 0,
    _bit_map_height : 0,
    _current_weapon : null,

    _body : null,
    _hits_line : null,
    _move_state : null,
    _attack_state : null,

    /**
     * @param {float} base_speed
     * @param {kg.scenes.PlayScreen} screen
     * @param {string} sprite_file_name
     * @param {string} current_weapon_code
     * @param {boolean} need_hits_line
     */
    ctor : function (base_speed, screen, sprite_file_name, current_weapon_code, need_hits_line)
    {
        this._super();

        var body_sp, csize, bitm, cw, red_line, hl;

        this._base_speed = base_speed;
        this._main_screen = screen;

        this._body = body_sp = new cc.Sprite(sprite_file_name);
        csize = body_sp.getContentSize();
        body_sp.setAnchorPoint(0.5, 0.5);
        body_sp.setPosition(csize.width / 2, csize.height / 2);
        this.addChild(body_sp);
        this.setContentSize(csize);
        this.setAnchorPoint(0.5, 0.5);

        this._bit_map = bitm = new kg.ctors.BoolBitMap();
        kg.utils.init_bool_bit_map_from_image(bitm, sprite_file_name);
        this._bit_map_width = bitm._width;
        this._bit_map_height = bitm._height;
        if (this._bit_map_width == 0 || this._bit_map_height == 0) throw "MapActor - bit map size is 0";

        this._current_weapon = cw = kg.factory.create_weapon(current_weapon_code);
        body_sp.addChild(cw);

        if (need_hits_line)
        {
            red_line = new cc.Sprite(res.red_pixel_png);
            red_line.setAnchorPoint(0.5, 0);
            red_line.setPosition(csize.width / 2, csize.height + 2);
            red_line.setScaleX(50);
            red_line.setScaleY(5);
            this.addChild(red_line, 0);

            this._hits_line = hl = new cc.Sprite(res.green_pixel_png);
            hl.setAnchorPoint(0, 0);
            hl.setPosition(0, 0);
            hl.setScaleX(this.get_current_hp() / this.get_max_hp());
            red_line.addChild(hl, 0);
        }
    },

    /**
     * @param {kg.ctors.MoveState} new_state
     */
    replace_move_state : function (new_state)
    {
        this._move_state = new_state;
    },

    /**
     * @param {kg.ctors.AttackState} new_state
     */
    replace_attack_state : function (new_state)
    {
        this._attack_state = new_state;
    },

    /**
     * @param {cc.Point} point
     */
    is_intersect_with_point : function (point)
    {
        /* Объекты MapActor имеют форму круга с anchor point в центре. Поэтому вращение можно игнорировать. */
        return kg.utils.is_intersect_bitmap_and_point(this.get_left_bottom_bit_map_point(), this._bit_map, point);
    },

    get_left_bottom_bit_map_point : function ()
    {
        /* Свойства берутся из родительского класса cc.Node. */
        return cc.p(this._position.x - this._contentSize.width / 2, this._position.y - this._contentSize.height / 2);
    },

    /**
     * @param {float} x
     * @param {float} y
     */
    set_position : function (x, y)
    {
        this.setPosition(x, y);
    },

    /**
     * @param {float} delta_time
     */
    check_move_and_attack : function (delta_time)
    {
        if (this._move_state)
        {
            this._move_state.check_input(this);
            this._move_state.update_character(delta_time, this);
        }
        if (this._attack_state)
        {
            this._attack_state.check_input(this);
            this._attack_state.actions(delta_time, this);
        }
    },

    /**
     * @param {string} code
     */
    set_new_weapon : function (code)
    {
        this._body.removeChild(this._current_weapon, true);
        this._current_weapon = kg.factory.create_weapon(code);
        this._body.addChild(this._current_weapon);
    },

    /**
     * @param {float} angle
     */
    set_rotate_angle : function (angle)
    {
        var b = this._body;
        while (angle < 0) angle += 360;
        while (angle > 360) angle -= 360;
        if (angle > 90 && angle < 270)
        {
            b.setScaleX(-1);
            b.setRotation(angle - 180);
            this._current_weapon._scale_x = -1;
        }
        else {
            b.setScaleX(1);
            b.setRotation(angle);
            this._current_weapon._scale_x = 1;
        }
    },

    get_rotate_angle : function ()
    {
        var b = this._body;
        return b.getRotation() + (b.getScaleX() > 0 ? 0 : 180);
    },

    on_target_dead : function ()
    {
        var ms = this._move_state, as = this._attack_state;
        if (ms) ms.on_target_dead(this);
        if (as) as.on_target_dead(this);
    },

    update_hits_line : function ()
    {
        var hl = this._hits_line;
        if (hl) hl.setScaleX(this.get_current_hp() / this.get_max_hp());
    },

    /**
     * @param {string} text
     * @param {cc.Color} color
     */
    set_popup_string : function (text, color)
    {
        var label = new cc.LabelTTF(text, "Arial", 26);
        label.setColor(color);
        label.setAnchorPoint(0.5, 0);
        label.setPosition(this._contentSize.width / 2, this._contentSize.height + 8);
        this.addChild(label, 5);
        label.runAction(cc.sequence(
            cc.spawn(
                cc.moveBy(1, cc.p(0, 30)),
                cc.scaleTo(1, 0.5)
            ),
            cc.removeSelf(true)
        ));
    },

    get_xp_price : function ()
    {
        return (this.get_strength() + this.get_accuracy()) * 200;
    },

    get_current_hp : null,

    get_max_hp : null,

    get_strength : null,

    get_accuracy : null,

    get_bullets_count : null,

    remove_one_bullet : null,

    add_hp : null,

    add_damage : null
});
