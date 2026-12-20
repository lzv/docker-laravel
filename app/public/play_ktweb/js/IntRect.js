/**
 * Свой cc.Rect, только целочисленный.
 * @param {number | kg.ctors.IntRect} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @constructor
 */
kg.ctors.IntRect = function (x, y, width, height)
{
    if (x === undefined)
    {
        this.x = 0;
        this.y = 0;
        this.width = 0;
        this.height = 0;
    }
    else if (y === undefined)
    {
        this.x = Math.floor(x.x);
        this.y = Math.floor(x.y);
        this.width = Math.floor(x.width);
        this.height = Math.floor(x.height);
    }
    else {
        this.x = Math.floor(x);
        this.y = Math.floor(y);
        this.width = Math.floor(width);
        this.height = Math.floor(height === undefined ? width : height);
    }
    if (this.width < 0) this.width = 0;
    if (this.height < 0) this.height = 0;
};

// Как в итераторах, endX и endY не включены в прямоугольник.

kg.ctors.IntRect.prototype = {

    beginX : function () {return this.x;},

    endX : function () {return this.x + this.width;},

    beginY : function () {return this.y;},

    endY : function () {return this.y + this.height;},

    isZeroArea : function () {return this.width == 0 || this.height == 0;},

    isIntersectsRect : function (rect)
    {
        return !(
            this.endX() <= rect.beginX() || rect.endX() <= this.beginX()
            || this.endY() <= rect.beginY() || rect.endY() <= this.beginY()
        );
    },

    getIntersectWithRect : function (rect)
    {
        if (this.isIntersectsRect(rect))
        {
            var i_begin_x = Math.max(this.beginX(), rect.beginX());
            var i_end_x = Math.min(this.endX(), rect.endX());       /* Гарантировано >= i_begin_x */
            var i_begin_y = Math.max(this.beginY(), rect.beginY());
            var i_end_y = Math.min(this.endY(), rect.endY());       /* Гарантировано >= i_begin_y */

            return new kg.ctors.IntRect(
                i_begin_x,
                i_begin_y,
                i_end_x - i_begin_x,
                i_end_y - i_begin_y
            );
        }
        else {
            return new kg.ctors.IntRect();
        }
    },

    toString : function ()
    {
        return "IntRect: point (" + this.x + ", " + this.y + "), size (" + this.width + ", " + this.height + ")";
    }
};
