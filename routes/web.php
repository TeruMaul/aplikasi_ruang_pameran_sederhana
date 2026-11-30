<?php

use App\Http\Controllers\LandingController;
use Illuminate\Support\Facades\Route;

Route::get('/', LandingController::class)->name('landing');
Route::get('/login', fn () => redirect()->route('landing'))->name('login');
Route::get('/daftar', fn () => redirect()->route('landing'))->name('register');
