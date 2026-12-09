<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['user_id', 'vehicle_id', 'service_id', 'appointment_date', 'status'])]
class Appointment extends Model
{
    use HasFactory;

    public const STATUSES = ['pending', 'approved', 'progress', 'done', 'rejected', 'cancelled'];

    public const SLOTS = ['08:00', '09:00', '10:30', '13:00', '14:30', '16:00'];

    public const ACTIVE = ['pending', 'approved', 'progress', 'done'];

    protected function casts(): array
    {
        return ['appointment_date' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function repair(): HasOne
    {
        return $this->hasOne(Repair::class);
    }
}
