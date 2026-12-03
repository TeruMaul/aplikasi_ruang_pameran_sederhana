<?php

use App\Http\Controllers\LandingController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\KaryaController;

Route::get('/', LandingController::class)->name('landing');
Route::get('/login', fn () => redirect()->route('landing'))->name('login');
Route::get('/daftar', fn () => redirect()->route('landing'))->name('register');
Route::get('/unggah', [KaryaController::class, 'create'])->name('karya.create');
Route::post('/karya', [KaryaController::class, 'store'])->name('karya.store');