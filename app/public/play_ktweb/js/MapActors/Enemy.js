kg.ctors.Enemy = kg.ctors.MapActor.extend(
{
    _db_id : 0,
    _second_weapon_code : "",
    _name_for_user : "",
    _strength : 0,
    _accuracy : 0,

    ctor : function (enemyDBParams, screen)
    {
        var type_params = kg.obj_params.get_enemy_map_params(enemyDBParams.type_code);

        /* base_speed, screen, sprite_file_name, current_weapon_code, need_hits_line */
        this._super(120, screen, type_params.img_file_name, enemyDBParams["weapon1"], true);

        this._move_state = new kg.ctors.EnemyWait(enemyDBParams["base_x"], enemyDBParams["base_y"]);
        this._attack_state = new kg.ctors.EnemyNoAttack();

        this._db_id = enemyDBParams.id;
        this._second_weapon_code = enemyDBParams["weapon2"];
        this._name_for_user = type_params.name_for_user;
        this._strength = enemyDBParams["strength"];
        this._accuracy = enemyDBParams["accuracy"];

        this.set_rotate_angle(enemyDBParams.angle);
    },

    set_position : function (x, y)
    {
        if (y === undefined)
        {
            y = x.y;
            x = x.x;
        }
        this.setPosition(x, y);
        kg.db.f.update_enemy_field(this._db_id, "pos_x", x);
        kg.db.f.update_enemy_field(this._db_id, "pos_y", y);
    },

    get_current_hp : function ()
    {
        return this.get_max_hp() - kg.db.f.get_enemy_field(this._db_id, "damage");
    },

    get_max_hp : function ()
    {
        return 10 + 5 * this.get_strength();
    },

    add_hp : function (count)
    {
        var hits_damage, real_add_hp;
        count = parseInt(count);
        hits_damage = kg.db.f.get_enemy_field(this._db_id, "damage");
        real_add_hp = Math.min(hits_damage, count);
        hits_damage -= count;
        if (hits_damage < 0) hits_damage = 0;
        kg.db.f.update_enemy_field(this._db_id, "damage", hits_damage);
        this.update_hits_line();
        this.set_popup_string("+" + real_add_hp, cc.color(0x00, 0xff, 0x00));
    },

    add_damage : function (damage)
    {
        damage = parseInt(damage);
        var hits_damage = parseInt(kg.db.f.get_enemy_field(this._db_id, "damage")) + damage;
        kg.db.f.update_enemy_field(this._db_id, "damage", hits_damage);
        this.update_hits_line();
        this.set_popup_string("-" + damage, cc.color(0xff, 0x00, 0x00));
    },

    get_strength : function () {return this._strength;},

    get_accuracy : function () {return this._accuracy;},

    change_weapon : function ()
    {
        if (this._second_weapon_code.length > 0)
        {
            kg.ctors.MapActor.prototype.set_new_weapon.call(this, this._second_weapon_code);
            kg.db.f.update_enemy_field(this._db_id, "weapon1", this._second_weapon_code);
            kg.db.f.update_enemy_field(this._db_id, "weapon2", "");
            this._second_weapon_code = "";
        }
    },

    get_bullets_count : function (code)
    {
        return kg.db.f.get_enemy_field(this._db_id, "bullets");
    },

    remove_one_bullet : function (code)
    {
        var count = this.get_bullets_count(code);
        if (count > 0) kg.db.f.update_enemy_field(this._db_id, "bullets", --count);
    },

    remove_self_from_db : function ()
    {
        kg.db.f.delete_enemy_from_map(this._db_id);
    }
});
