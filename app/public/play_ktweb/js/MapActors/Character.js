kg.ctors.Character = kg.ctors.MapActor.extend(
{
    xp_to_next_level : 0,

    /**
     * @param {kg.scenes.PlayScreen} screen
     */
    ctor : function (screen)
    {
        var weapon = kg.db.f.get_character_value("weapon"), current_level, i;

        /* base_speed, screen, sprite_file_name, current_weapon_code, need_hits_line */
        this._super(150, screen, res.kolobok_png, weapon, false);

        this._move_state = new kg.ctors.StandStill();
        this._attack_state = new kg.ctors.NoAttack();

        kg.ctors.MapActor.prototype.set_rotate_angle.call(
            this,
            kg.db.f.get_character_value("rotate_angle")
        );

        current_level = kg.db.f.get_character_value("level");
        for (i = 1; i <= current_level; ++i) this.xp_to_next_level += i * 1000;
    },

    add_xp : function (xp_count)
    {
        var current_xp, level, cp, set_character_value = kg.db.f.set_character_value,
            get_character_value = kg.db.f.get_character_value, self = this;
        xp_count = parseInt(xp_count);

        current_xp = get_character_value("experience") + xp_count;
        set_character_value("experience", current_xp);
        this.set_popup_string("+" + xp_count + " XP", cc.color(0x00, 0xff, 0x00));

        if (current_xp >= this.xp_to_next_level)
        {
            level = this.get_level() + 1;
            set_character_value("level", level);
            this.xp_to_next_level += level * 1000;

            cp = this.get_free_cp() + 1;
            set_character_value("free_CP", cp);

            this.runAction(cc.sequence(
                cc.delayTime(0.25),
                cc.callFunc(function () {self.set_popup_string("+1 level", cc.color(0x00, 0xff, 0x00));})
            ));

            this._main_screen.updateInterface();
        }
    },

    get_level : function ()
    {
        return kg.db.f.get_character_value("level");
    },

    get_free_cp : function ()
    {
        return kg.db.f.get_character_value("free_CP");
    },

    add_bullets : function (code, count)
    {
        var params, current_count;

        params = kg.obj_params.get_bullet_params(code);
        current_count = kg.db.f.get_character_value(params.character_db_code);
        current_count += count;
        kg.db.f.set_character_value(params.character_db_code, current_count);
        this._main_screen.updateInterface();
    },

    get_bullets_count : function (code)
    {
        return kg.db.f.get_character_value(kg.obj_params.get_bullet_params(code).character_db_code);
    },

    add_hp : function (count)
    {
        var hits_damage, real_add_hp;

        hits_damage = kg.db.f.get_character_value("hits_damage");
        real_add_hp = Math.min(hits_damage, count);
        hits_damage -= count;
        if (hits_damage < 0) hits_damage = 0;
        kg.db.f.set_character_value("hits_damage", hits_damage);
        this._main_screen.updateInterface();
        this.set_popup_string("+" + real_add_hp, cc.color(0x00, 0xff, 0x00));
    },

    add_damage : function (damage)
    {
        var hits_damage = kg.db.f.get_character_value("hits_damage") + damage;
        kg.db.f.set_character_value("hits_damage", hits_damage);
        this._main_screen.updateInterface();
        this.set_popup_string("-" + damage, cc.color(0xff, 0x00, 0x00));
    },

    get_current_hp : function ()
    {
        return this.get_max_hp() - kg.db.f.get_character_value("hits_damage");
    },

    get_max_hp : function ()
    {
        return 10 + 5 * this.get_strength();
    },

    set_position : function (x, y)
    {
        if (y === undefined)
        {
            y = x.y;
            x = x.x;
        }
        this.setPosition(x, y);
        kg.db.f.set_character_value("pos_x", x);
        kg.db.f.set_character_value("pos_y", y);
    },

    set_rotate_angle : function (angle)
    {
        kg.ctors.MapActor.prototype.set_rotate_angle.call(this, angle);
        kg.db.f.set_character_value("rotate_angle", angle);
    },

    set_new_weapon : function (code)
    {
        kg.ctors.MapActor.prototype.set_new_weapon.call(this, code);
        kg.db.f.set_character_value("weapon", code);
    },

    get_strength : function ()
    {
        return kg.db.f.get_character_value("strength");
    },

    get_accuracy : function ()
    {
        return kg.db.f.get_character_value("accuracy");
    },

    add_one_strength : function ()
    {
        var cp = this.get_free_cp();
        if (cp > 0)
        {
            kg.db.f.set_character_value("strength", this.get_strength() + 1);
            kg.db.f.set_character_value("free_CP", --cp);
        }
    },

    add_one_accuracy : function ()
    {
        var cp = this.get_free_cp();
        if (cp > 0)
        {
            kg.db.f.set_character_value("accuracy", this.get_accuracy() + 1);
            kg.db.f.set_character_value("free_CP", --cp);
        }
    },

    remove_one_bullet : function (code)
    {
        var count = this.get_bullets_count(code);
        if (count > 0)
        {
            kg.db.f.set_character_value(kg.obj_params.get_bullet_params(code).character_db_code, --count);
            this._main_screen.updateInterface();
        }
    }
});
