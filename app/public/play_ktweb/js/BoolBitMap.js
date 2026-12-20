kg.ctors.BoolBitMap = function ()
{
    this._width = 0;
    this._height = 0;
    this._p = [];
};

kg.ctors.BoolBitMap.prototype = {

    is_init : function ()
    {
        return this._p.length > 0;
    },

    /**
     * @param {string} txt
     */
    initFromEncodedTxt : function (txt)
    {
        var ind = 0, len, w = "", h = "", iw, ih, arr = [], value, c = "", ic, t;

        if (kg.utils.isString(txt) && (len = txt.length) > 0)
        {
            while (ind < len && txt[ind] != "|") w += txt[ind++];
            iw = parseInt(w);
            ++ind;
            while (ind < len && txt[ind] != "|") h += txt[ind++];
            ih = parseInt(h);
            ++ind;
            value = (txt[ind] === "1");
            ind += 2;
            if (iw > 0 && ih > 0 && (iw + "") === w && (ih + "") === h)
            {
                while (ind < len && "0123456789".indexOf(txt[ind]) > 0) /* txt[ind] цифра, но не 0 */
                {
                    while (txt[ind] != "|") c += txt[ind++];
                    ic = parseInt(c);
                    for (t = 0; t < ic; ++t) arr.push(value);
                    value = !value;
                    c = "";
                    ++ind;
                }
                if (arr.length == iw * ih)
                {
                    this._width = iw;
                    this._height = ih;
                    this._p = arr;
                }
            }
        }
    },

    /* Параметры x и y должны быть целочисленные! Для скорости работы они не корректируются. */
    at : function (x, y)
    {
        return this._p[y * this._width + x];
    },

    /* Параметры x и y должны быть целочисленные! Для скорости работы они не корректируются. */
    set_value : function (x, y, value)
    {
        this._p[y * this._width + x] = !!value;
    },

    /* Параметры x и y должны быть целочисленные! Для скорости работы они не корректируются. */
    is_inside : function (x, y)
    {
        return x >= 0 && x < this._width && y >= 0 && y < this._height;
    }
};
