/**
 * @param {cc.Point} direction
 * @constructor
 */
kg.ctors.MoveToVector = function (direction)
{
    this._direction = kg.utils.getNormalized(direction);
};

kg.ctors.MoveToVector.prototype = Object.create(kg.ctors.MoveState.prototype);

kg.ctors.MoveToVector.prototype.check_input = function (mapActor)
{
    var obj, napr = kg.inputManager.check_NAPR_play_rules();
    if (napr.is_true())
    {
        this._direction = napr.get_direction();
        mapActor.set_rotate_angle(kg.utils.get_angle_of_vector(this._direction));
    }
    else {
        obj = new kg.ctors.StandStill();
        mapActor.replace_move_state(obj);
    }
};

kg.ctors.MoveToVector.prototype.update_character = function (dt, mapActor)
{
    var prev_position, new_position, pmul = kg.utils.mulPoint, psum = kg.utils.summPoints;

    prev_position = mapActor.getPosition();
    new_position = psum(prev_position, pmul(this._direction, dt * mapActor._base_speed));
    mapActor.setPosition(new_position); /* Изменение только позиции, без дополнительных действий. */

    if (mapActor._main_screen.isIntersectMapActorWithMoveObstructions(mapActor))
        mapActor.setPosition(prev_position); /* Возврат предыдущей позиции */
    else
        mapActor.set_position(new_position); /* Установка позиции с доп. действиями, разными для разных наследников MapActor. */
};
