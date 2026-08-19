<?php

/*
 * This file is part of fof/nightmode.
 *
 * Copyright (c) FriendsOfFlarum.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace FoF\NightMode\Content;

use Flarum\Frontend\Document;
use Flarum\Http\RequestUtil;
use Illuminate\Support\Arr;
use Psr\Http\Message\ServerRequestInterface as Request;

class Assets extends \Flarum\Frontend\Content\Assets
{
    /**
     * @param Document $document
     * @param Request  $request
     */
    public function __invoke(Document $document, Request $request)
    {
        $frontend = $this->assets->getName();

        // Ensure that assets are populated and automatically recompiled if in debug mode.
        parent::__invoke($document, $request);

        // Only apply nightmode to forum & admin frontends
        if ($frontend !== 'forum' && $frontend !== 'admin') {
            // Add CSS of other frontends directly to $document->head instead of the document
            // itself adding the links so it loads after the main forum CSS.
            //
            // E.g. fixes flarum/embed styles looking funny with nightmode installed.
            foreach ($document->css as $css) {
                $document->head[] = sprintf('<link rel="stylesheet" href="%s" />', $css);
            }

            // Wipe CSS list
            $document->css = [];

            return;
        }

        $nightCss = $this->assets->makeDarkCss();
        $dayCss = $this->assets->makeCss();

        if ($this->config->inDebugMode()) {
            $this->forceCommit([$dayCss, $nightCss]);
        }

        $preference = $this->getThemePreference($request);

        // Keep both stylesheets loaded so a theme switch only changes their
        // media rules in the browser and never has to fetch the other CSS file.
        $document->head[] = $this->generatePreloadTag($dayCss->getUrl());
        $document->head[] = $this->generatePreloadTag($nightCss->getUrl());
        $document->head[] = $this->generateTag($dayCss->getUrl(), 'light', $preference);
        $document->head[] = $this->generateTag($nightCss->getUrl(), 'dark', $preference);

        $document->payload['fof-nightmode.assets.day'] = $dayCss->getUrl();
        $document->payload['fof-nightmode.assets.night'] = $nightCss->getUrl();
    }

    protected function assembleCompilers(?string $locale): array
    {
        return [
            'js'  => [$this->assets->makeJs(), $this->assets->makeLocaleJs($locale)],
            'css' => [$this->assets->makeLocaleCss($locale)],
        ];
    }

    protected function generatePreloadTag(?string $url): string
    {
        return sprintf('<link rel="preload" href="%s" as="style" />', $url);
    }

    /**
     * @param string|null $url
     * @param string      $type
     * @param int         $preference
     *
     * @return string
     */
    protected function generateTag(?string $url, string $type, int $preference): string
    {
        if ($preference === 0) {
            $media = $type === 'dark' ? '(prefers-color-scheme: dark)' : 'not all and (prefers-color-scheme: dark)';
        } else {
            $isActive = ($preference === 1 && $type === 'light') || ($preference === 2 && $type === 'dark');
            $media = $isActive ? 'all' : 'not all';
        }

        return sprintf(
            '<link rel="stylesheet" media="%s" class="nightmode-%s" href="%s" />',
            $media,
            $type,
            $url
        );
    }

    /**
     * @param Request $request
     *
     * @return int
     */
    protected function getThemePreference(Request $request): int
    {
        $actor = RequestUtil::getActor($request);
        $default = (int) resolve('flarum.settings')->get('fof-nightmode.default_theme');
        $cookie = Arr::get($request->getCookieParams(), 'flarum_nightmode');

        // Theme switches write this cookie before starting the asynchronous
        // preference request. Prefer it so navigation is never held up by, or
        // races with, the backend save.
        if ($cookie !== null && in_array((string) $cookie, ['0', '1', '2'], true)) {
            return (int) $cookie;
        }

        return (int) ($actor->getPreference('fofNightMode') ?? $default);
    }
}
