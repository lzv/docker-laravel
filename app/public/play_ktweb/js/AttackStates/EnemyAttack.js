kg.ctors.EnemyAttack = function (target)
{
    this._target = target;
};

kg.ctors.EnemyAttack.prototype = Object.create(kg.ctors.AttackState.prototype);

kg.ctors.EnemyAttack.prototype.check_input = function (mapActor) {};

kg.ctors.EnemyAttack.prototype.actions = function (dt, mapActor)
{
    var cw = mapActor._current_weapon, get_angle = kg.utils.get_angle_of_vector,
        vec = kg.utils.getVector, distance = kg.utils.getDistance;

    if (cw._type === "FIRE" && cw.bullets_count_at(mapActor) == 0)
        mapActor.change_weapon();

    if (distance(mapActor.getPosition(), this._target.getPosition()) < cw._radius + 50)
    {
        mapActor.set_rotate_angle(get_angle(vec(mapActor.getPosition(), this._target.getPosition())));
        cw.start_attack(mapActor);
    }
    else {
        cw.stop_attack();
    }
};
