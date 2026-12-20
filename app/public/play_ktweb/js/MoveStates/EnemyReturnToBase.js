kg.ctors.EnemyReturnToBase = function (base_x, base_y)
{
    this._base_x = base_x;
    this._base_y = base_y;

    this.DistanceToCharacter = 400;
};

kg.ctors.EnemyReturnToBase.prototype = Object.create(kg.ctors.MoveState.prototype);

kg.ctors.EnemyReturnToBase.prototype.check_input = function (mapActor)
{
    var obj, distance = kg.utils.getDistance, character = mapActor._main_screen._character;

    if (distance(mapActor.getPosition(), character.getPosition()) < this.DistanceToCharacter)
    {
        obj = new kg.ctors.EnemyChase(character);
        mapActor.replace_move_state(obj);
    }
    else if (distance(mapActor.getPosition(), cc.p(this._base_x, this._base_y)) < 5)
    {
        obj = new kg.ctors.EnemyWait(this._base_x, this._base_y);
        mapActor.replace_move_state(obj);
    }
};

kg.ctors.EnemyReturnToBase.prototype.update_character = function (dt, mapActor)
{
    var old_pos, new_pos, direction, vec = kg.utils.getVector, norm = kg.utils.getNormalized,
        pmul = kg.utils.mulPoint, psum = kg.utils.summPoints, get_angle = kg.utils.get_angle_of_vector;

    direction = norm(vec(mapActor.getPosition(), cc.p(this._base_x, this._base_y)));
    old_pos = mapActor.getPosition();
    new_pos = psum(old_pos, pmul(direction, mapActor._base_speed * dt));
    mapActor.setPosition(new_pos);
    if (mapActor._main_screen.isIntersectMapActorWithMoveObstructions(mapActor))
    {
        mapActor.setPosition(old_pos);
        mapActor.replace_move_state(new kg.ctors.EnemyWait(this._base_x, this._base_y));
    }
    else {
        mapActor.set_rotate_angle(get_angle(direction));
        mapActor.set_position(new_pos);
    }
};
