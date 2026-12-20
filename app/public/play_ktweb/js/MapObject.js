// ---------------------     MapObject    -----------------------------------

kg.ctors.MapObject = cc.Node.extend(
{
    _code : "",

    _db_id : -1, /* -1 у объектов, которых нет в БД (постоянные объекты на карте). */

    _is_done : false,

    ctor : function (code)
    {
        this._super();

        this._code = code;
        this.setAnchorPoint(0.5, 0.5);
    },

    check_touch : null,

    is_intersect_with_point : null,

    add_self_into_db : undefined,

    delete_self_from_db : function () {},

    set_db_id : function (db_id) {this._db_id = db_id;},

    get_db_id : function () {return this._db_id;},

    run_touch_action : null
});

// ---------------------     MapVisibleObject    -----------------------------------

kg.ctors.MapVisibleObject = kg.ctors.MapObject.extend(
{
    _sprite : null,

    _bit_map : null,

    _width : 0,

    _height : 0,

    ctor : function (code, sprite_file_name)
    {
        this._super(code);

        this._sprite = new cc.Sprite(sprite_file_name);
        this._bit_map = new kg.ctors.BoolBitMap();
        kg.utils.init_bool_bit_map_from_image(this._bit_map, sprite_file_name);

        if (this._bit_map.is_init())
        {
            this._width = this._bit_map._width;
            this._height = this._bit_map._height;

            this._sprite.setAnchorPoint(0, 0);
            this.addChild(this._sprite);
            this.setContentSize(this._sprite.getContentSize());
        }
    },

    check_touch : function (character)
    {
        /* У cc.Rect есть свойства x и y, так что можно считать их так же и точками (cc.Point). */
        if (
            !this._is_done
            && kg.utils.is_intersect_two_bitmaps(
                this.getBoundingBox(), this._bit_map, character.getBoundingBox(), character._bit_map
            )
        )
            this.run_touch_action(character);
    },

    is_intersect_with_point : function (point)
    {
        /* Объекты MapObject не вращаются. */
        return kg.utils.is_intersect_bitmap_and_point(this.getBoundingBox(), this._bit_map, point);
    }
});

// ---------------------     MapInvisibleObject    -----------------------------------

kg.ctors.MapInvisibleObject = kg.ctors.MapObject.extend(
{
    _width : 0,

    _height : 0,

    ctor : function (code, width, height)
    {
        this._super(code);

        this._width = width;
        this._height = height;
        this.setContentSize(width, height);
    },

    check_touch : function (character)
    {
        if (
            !this._is_done
            && kg.utils.is_intersect_bitmap_and_rect(
                character.getBoundingBox(),
                character._bit_map,
                this.getBoundingBox()
            )
        )
            this.run_touch_action(character);
    },

    is_intersect_with_point : function (point)
    {
        return kg.utils.isRectContainsPoint(this.getBoundingBox(), point);
    }
});

// ---------------------     MapBullets    -----------------------------------

kg.ctors.MapBullets = kg.ctors.MapVisibleObject.extend(
{
    _name_for_user : "",

    _count : 0,

    ctor : function (bulletParams, count)
    {
        this._super(bulletParams.code, bulletParams.img_file_name);

        this._name_for_user = bulletParams.name_for_user;
        this._count = count;
    },

    run_touch_action : function (character)
    {
        this._is_done = true;
        character.add_bullets(this._code, this._count);
        character.set_popup_string("+" + this._count, cc.color(0x00, 0xff, 0x00));
        character._main_screen.deleteMapObject(this);
    },

    add_self_into_db : undefined,

    delete_self_from_db : function ()
    {
        if (this._db_id > 0) kg.db.f.delete_bullet_from_map(this._db_id);
    }
});

// ---------------------     MapWeapon    -----------------------------------

kg.ctors.MapWeapon = kg.ctors.MapVisibleObject.extend(
{
    _name_for_user : "",

    ctor : function (weaponParams)
    {
        this._super(weaponParams.code, weaponParams.img_file_name);

        this._name_for_user = weaponParams.name_for_user;
    },

    run_touch_action : function (character)
    {
        this._is_done = true;
        character.set_new_weapon(this._code);
        character._main_screen.deleteMapObject(this);
    },

    add_self_into_db : undefined,

    delete_self_from_db : function ()
    {
        if (this._db_id > 0) kg.db.f.delete_weapon_from_map(this._db_id);
    }
});

// ---------------------     Transitions    -----------------------------------

/**
 * @param {int} target_map_number
 * @param {float} target_pos_x
 * @param {float} target_pos_y
 * @constructor
 */
kg.ctors.MapTransition = function (target_map_number, target_pos_x, target_pos_y)
{
    this._target_map_number = target_map_number;
    this._target_pos_x = target_pos_x;
    this._target_pos_y = target_pos_y;
};

kg.ctors.MapTransition.prototype = {

    _target_map_number : 0,

    _target_pos_x : 0,

    _target_pos_y : 0,

    run_touch_action : function (character)
    {
        character._main_screen.set_pause(true);
        character._main_screen.pause();
        kg.db.f.set_character_value("map_number", this._target_map_number);
        kg.db.f.set_character_value("pos_x", this._target_pos_x);
        kg.db.f.set_character_value("pos_y", this._target_pos_y);

        kg.utils.preloadAndRun(
            kg.scenes.PlayScreen.getNeedRes(),
            function () {
                return new cc.TransitionFade(0.5, new kg.scenes.PlayScreen(), cc.color(0, 0, 0));
            }
        );
    }
};

// -------------------------

kg.ctors.MapVisibleTransition = kg.ctors.MapVisibleObject.extend(
{
    mapTransitionObj : {},

    _name_for_user : "",

    ctor : function (transitionOnMapParams)
    {
        var vtp, anim;

        this.mapTransitionObj = new kg.ctors.MapTransition(
            transitionOnMapParams.target_map_number,
            transitionOnMapParams.target_pos_x,
            transitionOnMapParams.target_pos_y
        );

        vtp = kg.obj_params.get_visible_transition_params(transitionOnMapParams.type_code);
        this._super(vtp.code, vtp.img_file_name);

        this._name_for_user = transitionOnMapParams.name_for_user;
        this.setAnchorPoint(transitionOnMapParams.ap_x, transitionOnMapParams.ap_y);

        if (vtp.anim_params.is_valid())
        {
            anim = kg.utils.create_animation_from_obj(vtp.anim_params);
            if (anim) this._sprite.runAction(cc.repeatForever(cc.animate(anim)));
        }
    },

    run_touch_action : function (character)
    {
        this._is_done = true;
        this.mapTransitionObj.run_touch_action(character);
    }
});

// -------------------------

kg.ctors.MapInvisibleTransition = kg.ctors.MapInvisibleObject.extend(
{
    mapTransitionObj : {},

    _name_for_user : "",

    ctor : function (transitionOnMapParams)
    {
        this.mapTransitionObj = new kg.ctors.MapTransition(
            transitionOnMapParams.target_map_number,
            transitionOnMapParams.target_pos_x,
            transitionOnMapParams.target_pos_y
        );

        this._super(transitionOnMapParams.type_code, transitionOnMapParams.width, transitionOnMapParams.height);

        this._name_for_user = transitionOnMapParams.name_for_user;
        this.setAnchorPoint(transitionOnMapParams.ap_x, transitionOnMapParams.ap_y);
    },

    run_touch_action : function (character)
    {
        this._is_done = true;
        this.mapTransitionObj.run_touch_action(character);
    }
});

// -------------------------

kg.factory.create_map_transition = function (transitionOnMapParams)
{
    if (transitionOnMapParams.type_code.length > 0)
        return new kg.ctors.MapVisibleTransition(transitionOnMapParams);
    else
        return new kg.ctors.MapInvisibleTransition(transitionOnMapParams);
};

// ---------------------     MapHealthPotion    -----------------------------------

kg.ctors.MapHealthPotion = kg.ctors.MapVisibleObject.extend(
{
    _name_for_user : "",

    _hp_count : 0,

    ctor : function (healthPotionMapParams)
    {
        this._super(healthPotionMapParams.code, healthPotionMapParams.img_file_name);

        this._name_for_user = healthPotionMapParams.name_for_user;
        this._hp_count = healthPotionMapParams.hp_count;
    },

    add_self_into_db : undefined,

    delete_self_from_db : function ()
    {
        if (this._db_id > 0) kg.db.f.delete_simple_object_from_map(this._db_id)
    },

    run_touch_action : function (character)
    {
        this._is_done = true;
        character.add_hp(this._hp_count);
        character._main_screen.deleteMapObject(this);
    }
});
