<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationPageController extends Controller
{
    /**
     * Show the notifications page.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('notifications/index');
    }
}
