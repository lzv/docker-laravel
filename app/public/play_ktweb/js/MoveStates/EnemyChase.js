kg.ctors.EnemyChase = function (target)
{
    this._target = target;
};

kg.ctors.EnemyChase.prototype = Object.create(kg.ctors.MoveState.prototype);

kg.ctors.EnemyChase.prototype.check_input = function (mapActor) {};

kg.ctors.EnemyChase.prototype.update_character = function (dt, mapActor)
{
    var old_pos, new_pos, direction, vec = kg.utils.getVector, norm = kg.utils.getNormalized,
        pmul = kg.utils.mulPoint, psum = kg.utils.summPoints, get_angle = kg.utils.get_angle_of_vector;

    direction = norm(vec(mapActor.getPosition(), this._target.getPosition()));
    old_pos = mapActor.getPosition();
    new_pos = psum(old_pos, pmul(direction, mapActor._base_speed * dt));
    mapActor.setPosition(new_pos);
    if (mapActor._main_screen.isIntersectMapActorWithMoveObstructions(mapActor))
    {
        mapActor.setPosition(old_pos);
    }
    else {
        mapActor.set_rotate_angle(get_angle(direction));
        mapActor.set_position(new_pos);
    }
};
