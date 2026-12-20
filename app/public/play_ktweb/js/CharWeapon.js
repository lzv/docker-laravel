//--------------------- CharWeapon -------------------------------

kg.ctors.CharWeapon = cc.Node.extend(
{
    _code : "",
    _type : "",
    _one_attack_time : 0,
    _base_damage : 0,
    _name_for_user : "",
    _radius : 0,
    _char_pos_x : 0,
    _char_pos_y: 0,

    _is_attack_running : false,
    _is_attack_in_process : false,
    _sprite : null,
    _scale_x : 1,

    ctor : function (weaponParams)
    {
        this._super();

        this._code = weaponParams.code;
        this._type = weaponParams.type;
        this._one_attack_time = (weaponParams.one_attack_time > 0 ? weaponParams.one_attack_time : 1);
        this._base_damage = (weaponParams.base_damage > 0 ? weaponParams.base_damage : 1);
        this._name_for_user = weaponParams.name_for_user;
        this._radius = (weaponParams.radius > 0 ? weaponParams.radius : 0);
        this._char_pos_x = weaponParams.char_pos_x;
        this._char_pos_y = weaponParams.char_pos_y;

        this._sprite = new cc.Sprite(weaponParams.img_file_name);
        this._sprite.setAnchorPoint(0, 0);
        this.addChild(this._sprite, 0);
        this.setContentSize(this._sprite.getContentSize());

        this.setPosition(this._char_pos_x, this._char_pos_y);
    },

    start_attack : null,

    stop_attack : function ()
    {
        this._is_attack_running = false;
    },

    bullets_count_at : function ()
    {
        return 0;
    }
});

//--------------------- MeleeWeapon -------------------------------

kg.ctors.MeleeWeapon = kg.ctors.CharWeapon.extend(
{
    ctor : function (weaponParams)
    {
        this._super(weaponParams);

        this.setAnchorPoint(0.5, 0);
    },

    start_attack : function (actor)
    {
        this._is_attack_running = true;
        if (!this._is_attack_in_process) this.one_attack(actor);
    },

    one_attack : function (actor)
    {
        var self = this, move_time, wait_time;

        this._is_attack_in_process = true;
        move_time = (this._one_attack_time / 7) * 2;
        wait_time = (this._one_attack_time / 7) * 3;

        /* В js-версии глюк, если scale x < 0. */
        this.runAction(cc.sequence(
            cc.spawn(
                cc.moveTo(move_time, (
                    this._scale_x > 0 ?
                        cc.p(50, 25) : cc.p(50, 25 + this.getContentSize().width))
                ),
                cc.rotateBy(move_time, 90 * this._scale_x)
            ),
            cc.callFunc(function () {actor._main_screen.on_attack(actor);}),
            cc.delayTime(wait_time),
            cc.spawn(
                cc.moveTo(move_time, this.getPosition()),
                cc.rotateBy(move_time, -90 * this._scale_x)
            ),
            cc.callFunc(function () {
                self._is_attack_in_process = false;
                if (self._is_attack_running) self.one_attack(actor);
            })
        ));
    }
});

//--------------------- FireWeapon -------------------------------

kg.ctors.FireWeapon = kg.ctors.CharWeapon.extend(
{
    _bullet_code : "", /* Код используемых патронов. */
    _second_sprite : null,

    ctor : function (weaponParams)
    {
        this._super(weaponParams);

        this._bullet_code = weaponParams.bullet_code;
        this.setAnchorPoint(0, 1);

        this._second_sprite = new cc.Sprite(weaponParams.img_file_name.replace(".png", "_flash.png"));
        this._second_sprite.setAnchorPoint(0, 0);
        this._second_sprite.setVisible(false);
        this.addChild(this._second_sprite, 1);
    },

    start_attack : function (actor)
    {
        this._is_attack_running = true;
        if (!this._is_attack_in_process) this.one_attack(actor, true);
    },

    one_attack : function (actor, first)
    {
        var self = this, cur_pos = this.getPosition(), korrection;

        /* В js-версии жесткий глюк, если scale x < 0. */
        if (actor.get_bullets_count(this._bullet_code) > 0)
        {
            this._is_attack_in_process = true;
            if (first) this.setPosition(cc.p(cur_pos.x + 5, cur_pos.y + 8));
            this.runAction(cc.spawn(
                cc.sequence(
                    cc.callFunc(function () {
                        self._second_sprite.setVisible(true);
                        self._sprite.setVisible(false);
                    }),
                    cc.delayTime(0.03),
                    cc.callFunc(function () {
                        self._second_sprite.setVisible(false);
                        self._sprite.setVisible(true);
                    })
                ),
                cc.sequence(
                    cc.callFunc(function () {
                        actor.remove_one_bullet(self._bullet_code);
                        actor._main_screen.on_attack(actor);
                    }),
                    cc.delayTime(this._one_attack_time),
                    cc.callFunc(function () {
                        self._is_attack_in_process = false;
                        if (self._is_attack_running) self.one_attack(actor, false);
                        else self.setPosition(self._char_pos_x, self._char_pos_y);
                    })
                )
            ));
        }
        else {
            this._is_attack_running = false;
            this.setPosition(this._char_pos_x, this._char_pos_y);
        }
    },

    bullets_count_at : function (actor)
    {
        return actor.get_bullets_count(this._bullet_code);
    }
});

//--------------------- create_weapon -------------------------------

kg.factory.create_weapon = function (code)
{
    var result = null, weaponParams = kg.obj_params.get_weapon_params(code);
    if (weaponParams.type === "MELEE") result = new kg.ctors.MeleeWeapon(weaponParams);
    else if (weaponParams.type === "FIRE") result = new kg.ctors.FireWeapon(weaponParams);
    return result;
};
