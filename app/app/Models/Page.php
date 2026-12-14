<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Table(name: "pages", key: "patch", keyType: 'string', incrementing: false, timestamps: false)]
#[Guarded(['view_counter'])]
class Page extends Model
{

}
