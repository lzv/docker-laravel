/*
 * Сцена загрузчика начинала загрузку по событию onEnter. Но если на сцену загрузки происходит переход с эффектом,
 * а загрузка заканчивается раньше, чем отрабатывает эффект, то дальнейшего перехода не происходит.
 * Что бы переход с загрузчика происходил, он должен начинать загрузку по событию onEnterTransitionDidFinish,
 * то есть уже после того, как эффект отработает.
 */

cc.LoaderScene.prototype.onEnterTransitionDidFinish = function ()
{
    var self = this;
    cc.Node.prototype.onEnterTransitionDidFinish.call(self);
    self.schedule(self._startLoading, 0.05);
};

cc.LoaderScene.prototype.onEnter = function ()
{
    cc.Node.prototype.onEnter.call(this);
};
