kg.ctors.AttackDirection = function (direction)
{
    this._direction = kg.utils.getNormalized(direction);
};

kg.ctors.AttackDirection.prototype = Object.create(kg.ctors.AttackState.prototype);

kg.ctors.AttackDirection.prototype.check_input = function (mapActor)
{
    var point_type, obj, inputManager = kg.inputManager, main_screen = mapActor._main_screen,
        vec = kg.utils.getVector, pmul = kg.utils.mulPoint, psum = kg.utils.summPoints,
        norm = kg.utils.getNormalized;

    if (inputManager.is_mouse_right_key())
    {
        this._direction = norm(vec(
            mapActor.getPosition(),
            psum(inputManager.get_mouse_pos(), pmul(main_screen.getLayersPos(), -1))
        ));

        if (inputManager.is_mouse_left_key_play_rules())
        {
            point_type = main_screen.getPointType(inputManager.get_mouse_pos());
            if (point_type === "ENEMY")
            {
                obj = new kg.ctors.AttackDirectionWhileChase(this._direction, main_screen.getLastFoundEnemy());
                mapActor.replace_attack_state(obj);
            }
        }
    }
    else {
        obj = new kg.ctors.NoAttack();
        mapActor.replace_attack_state(obj);
    }
};

kg.ctors.AttackDirection.prototype.actions = function (dt, mapActor)
{
    mapActor.set_rotate_angle(kg.utils.get_angle_of_vector(this._direction));
    mapActor._current_weapon.start_attack(mapActor);
};
