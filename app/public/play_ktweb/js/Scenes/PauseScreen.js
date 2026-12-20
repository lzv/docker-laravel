kg.scenes.PauseScreen = kg.scenes.GameScreen.extend(
{
    _menu : null,

    ctor : function ()
    {
        var visibleSize = cc.director.getWinSize(), title;

        this._super();

        title = new cc.LabelTTF("Пауза", "Arial", 50);
        title.setAnchorPoint(0.5, 1);
        title.setPosition(visibleSize.width / 2, visibleSize.height - 150);
        this.addChild(title, 0);

        this._menu = this.create_menu();
        this.addChild(this._menu);
    },

    onEnterTransitionDidFinish : function ()
    {
        var self = this;

        this._super();

        kg.inputManager.additional_callbacks.keyPressed = function(code, event)
        {
            if (code === kg.keys_codes.ESC) self.onReturnToGame();
        };
    },

    onReturnToGame : function ()
    {
        cc.director.popScene();
    },

    onSaveGame : function ()
    {
        var self = this;

        kg.db.f.save();
        this._menu.pause();
        this.runAction(cc.sequence(
            cc.delayTime(0.5),
            cc.callFunc(function () {
                self.removeChild(self._menu, true);
                self._menu = self.create_menu();
                self.addChild(self._menu);
            })
        ));
    },

    onLoadGame : function ()
    {
        if (kg.db.f.is_save_exist())
        {
            kg.db.f.load();
            var scene = new kg.scenes.PlayScreen();
            cc.director.popScene();
            cc.director.runScene(scene);
        }
    },

    onExitToStartScreen : function ()
    {
        var scene = new kg.scenes.StartScreen();
        cc.director.popScene();
        cc.director.runScene(scene);
    },

    create_menu : function ()
    {
        var menu, nmit, visibleSize = cc.director.getWinSize();

        menu = new kg.ctors.MouseAndKeyMenu(true);

        menu.addChild(new kg.ctors.NormalMenuItemLabel(
            new cc.LabelTTF("Вернуться к игре", "Arial", 40),
            this.onReturnToGame.bind(this),
            this
        ));
        menu.addChild(new kg.ctors.NormalMenuItemLabel(
            new cc.LabelTTF("Сохранить игру", "Arial", 40),
            this.onSaveGame.bind(this),
            this
        ));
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

        return menu;
    }
});
