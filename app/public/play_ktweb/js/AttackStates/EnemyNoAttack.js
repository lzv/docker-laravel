kg.ctors.EnemyNoAttack = function ()
{
    this.DistanceToCharacter = 400;
};

kg.ctors.EnemyNoAttack.prototype = Object.create(kg.ctors.AttackState.prototype);

kg.ctors.EnemyNoAttack.prototype.check_input = function (mapActor)
{
    var obj, character = mapActor._main_screen._character;

    if (kg.utils.getDistance(mapActor.getPosition(), character.getPosition()) < this.DistanceToCharacter)
    {
        obj = new kg.ctors.EnemyAttack(character);
        mapActor.replace_attack_state(obj);
    }
};

kg.ctors.EnemyNoAttack.prototype.actions = function (dt, mapActor)
{
    mapActor._current_weapon.stop_attack();
};