kg.ctors.EnemyWait = function (base_x, base_y)
{
    var circle_in_rad = kg.utils.degree_to_rad(359.99999);

    this._get_rand_angle = function () {return Math.random() * circle_in_rad;};
    this._base_x = base_x;
    this._base_y = base_y;
    this._need_new_direction = true;
    this._direction = cc.p(0, 0);
    this._distance = 0;

    this.DistanceInLine = 200;
    this.DistanceFromBase = 300;
    this.DistanceToCharacter = 400;
};

kg.ctors.EnemyWait.prototype = Object.create(kg.ctors.MoveState.prototype);

kg.ctors.EnemyWait.prototype.check_input = function (mapActor)
{
    var obj, distance = kg.utils.getDistance, character = mapActor._main_screen._character;

    if (distance(mapActor.getPosition(), character.getPosition()) < this.DistanceToCharacter)
    {
        obj = new kg.ctors.EnemyChase(character);
        mapActor.replace_move_state(obj);
    }
    else if (distance(mapActor.getPosition(), cc.p(this._base_x, this._base_y)) > this.DistanceFromBase)
    {
        obj = new kg.ctors.EnemyReturnToBase(this._base_x, this._base_y);
        mapActor.replace_move_state(obj);
    }
};

kg.ctors.EnemyWait.prototype.update_character = function (dt, mapActor)
{
    var angle, step_distance, old_pos, new_pos, pmul = kg.utils.mulPoint, psum = kg.utils.summPoints;

    if (this._need_new_direction)
    {
        angle = this._get_rand_angle();
        this._direction = cc.p(Math.cos(angle), -Math.sin(angle));
        this._need_new_direction = false;
        this._distance = this.DistanceInLine;
        mapActor.set_rotate_angle(kg.utils.rad_to_degree(angle));
    }

    if (this._distance > 0)
    {
        step_distance = mapActor._base_speed * dt;
        old_pos = mapActor.getPosition();
        new_pos = psum(old_pos, pmul(this._direction, step_distance));
        mapActor.setPosition(new_pos);
        if (mapActor._main_screen.isIntersectMapActorWithMoveObstructions(mapActor))
        {
            mapActor.setPosition(old_pos);
            this._need_new_direction = true;
        }
        else {
            mapActor.set_position(new_pos);
            this._distance -= step_distance;
        }
    }
    else {
        this._need_new_direction = true;
    }
};
