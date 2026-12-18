<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\VehicleController;
use App\Http\Controllers\Worker;
use Illuminate\Support\Facades\Route;

// Public
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);
Route::get('/services', [ServiceController::class, 'index']);
Route::get('/services/{service}', [ServiceController::class, 'show']);

// Role specific
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'password']);

    // Customer
    Route::middleware('role:customer')->group(function () {
        Route::get('/dashboard', DashboardController::class);
        Route::apiResource('vehicles', VehicleController::class)->except('show');
        Route::get('/slots', [AppointmentController::class, 'slots']);
        Route::get('/appointments', [AppointmentController::class, 'index']);
        Route::post('/appointments', [AppointmentController::class, 'store']);
        Route::get('/appointments/{appointment}', [AppointmentController::class, 'show']);
        Route::patch('/appointments/{appointment}/cancel', [AppointmentController::class, 'cancel']);
    });

    // Worker
    Route::middleware('role:worker')->prefix('worker')->group(function () {
        Route::get('/repairs', [Worker\RepairController::class, 'index']);
        Route::get('/repairs/{repair}', [Worker\RepairController::class, 'show']);
        Route::patch('/repairs/{repair}', [Worker\RepairController::class, 'update']);
    });

    // Admin
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', Admin\DashboardController::class);

        Route::get('/appointments', [Admin\AppointmentController::class, 'index']);
        Route::get('/appointments/export', [Admin\AppointmentController::class, 'export']);
        Route::patch('/appointments/{appointment}/approve', [Admin\AppointmentController::class, 'approve']);
        Route::patch('/appointments/{appointment}/reject', [Admin\AppointmentController::class, 'reject']);

        Route::apiResource('repairs', Admin\RepairController::class)->except('show');
        Route::apiResource('users', Admin\UserController::class)->except('show');
        Route::apiResource('services', Admin\ServiceController::class)->except('show');
    });
});
