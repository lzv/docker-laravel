kg.scenes.DeadScreen = kg.scenes.GameScreen.extend(
{
    ctor : function ()
    {
        var visibleSize = cc.director.getWinSize(), title, menu, nmit;

        this._super();

        title = new cc.LabelTTF("Ваш персонаж мертв", "Arial", 50);
        title.setAnchorPoint(0.5, 1);
        title.setPosition(visibleSize.width / 2, visibleSize.height - 150);
        this.addChild(title, 0);

        menu = new kg.ctors.MouseAndKeyMenu(true);

        nmit = new kg.ctors.NormalMenuItemLabel(
            new cc.LabelTTF("Загрузить сохраненную игру", "Arial", 40),
            this.onLoadGame.bind(this),
            this
        );
        nmit.setEnabled(kg.db.f.is_save_exist());
        menu.addChild(nmit);
        menu.addChild(new kg.ctors.NormalMenuItemLabel(
            new cc.LabelTTF("Выйти в главное меню", "Arial", 40),
            this.onExitToStartScreen.bind(this),
            this
        ));

        menu.alignItemsVerticallyWithPadding(10);
        menu.setAnchorPoint(0.5, 0.5);
        menu.setPosition(visibleSize.width / 2, visibleSize.height / 2);

        this.addChild(menu);
    },

    onLoadGame : function ()
    {
        if (kg.db.f.is_save_exist())
        {
            kg.db.f.load();
            kg.utils.preloadAndRun(
                kg.scenes.PlayScreen.getNeedRes(),
                function () {
                    return new cc.TransitionFade(0.5, new kg.scenes.PlayScreen(), cc.color(0, 0, 0));
                }
            );
        }
    },

    onExitToStartScreen : function ()
    {
        kg.utils.preloadAndRun(
            kg.res_arr.startScreen,
            function () {
                return new cc.TransitionFade(0.5, new kg.scenes.StartScreen(), cc.color(0, 0, 0));
            }
        );
    }
});
