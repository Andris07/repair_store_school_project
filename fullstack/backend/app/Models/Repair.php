<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['appointment_id', 'employee_id', 'description', 'note', 'status'])]
class Repair extends Model
{
    use HasFactory;

    public const STATUSES = ['approved', 'progress', 'done'];

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    // a javítás állapota a foglalás állapotát is viszi magával.
    protected static function booted(): void
    {
        static::saved(function (Repair $repair) {
            $appointment = $repair->appointment;
            if ($appointment && $appointment->status !== $repair->status) {
                $appointment->update(['status' => $repair->status]);
            }
        });
    }
}
