kg.scenes.GameScreen = cc.Scene.extend(
{
    ctor : function ()
    {
        this._super();
    },

    onExitTransitionDidStart : function ()
    {
        this._super();
        kg.inputManager.unlink_with_node(this);
    },

    onEnterTransitionDidFinish : function ()
    {
        this._super();
        kg.inputManager.link_with_node(this);
    }
});