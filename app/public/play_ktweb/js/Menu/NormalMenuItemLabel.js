kg.ctors.NormalMenuItemLabel = cc.MenuItemLabel.extend(
{
    // Убрана остановка действий и возврат к оригинальному размеру.
    activate: function ()
    {
        if (this._enabled) cc.MenuItem.prototype.activate.call(this);
    },

    // Уменьшено время действия с 0.1 до 0.05.
    selected: function ()
    {
        if (this._enabled)
        {
            cc.MenuItem.prototype.selected.call(this);

            var action = this.getActionByTag(cc.ZOOM_ACTION_TAG);
            if (action)
                this.stopAction(action);
            else
                this._originalScale = this.scale;

            var zoomAction = cc.scaleTo(0.05, this._originalScale * 1.2);
            zoomAction.setTag(cc.ZOOM_ACTION_TAG);
            this.runAction(zoomAction);
        }
    },

    // Уменьшено время действия с 0.1 до 0.05.
    unselected: function ()
    {
        if (this._enabled)
        {
            cc.MenuItem.prototype.unselected.call(this);
            this.stopActionByTag(cc.ZOOM_ACTION_TAG);
            var zoomAction = cc.scaleTo(0.05, this._originalScale);
            zoomAction.setTag(cc.ZOOM_ACTION_TAG);
            this.runAction(zoomAction);
        }
    }
});