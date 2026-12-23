# q-menu-2

<p align="center">
  custom dark main menu for garry's mod: radial menu, animated gif backgrounds, terminal style pages and ui sounds
</p>

> [!TIP]
> fully customizable background gifs via configuration file.

## what's inside

- radial main menu with floating buttons instead of the old default main menu
- pages: new game, servers, addons, dupes, saves, demos and options
- ui sounds on hover, click and back (hover / click / return)
- animated gif background with smooth crossfade between gifs
- terminal style boot screen and loading screen
- author card in the top left corner (github / telegram)

## installation

1. download the repository files
2. place the folder into your `garrysmod/addons/` directory
3. restart the game

## ui sounds

sounds are played with `surface.PlaySound` and live in the `sound/` folder:

- `sound/garrysmod/ui_hover.wav` — button hover
- `sound/garrysmod/ui_click.wav` — button click
- `sound/garrysmod/ui_return.wav` — back button

## custom background gifs

to change or add background gifs:

1. put your `.gif` files into `html/gif/`
2. open `html/js/menu/control.Menu.js`
3. edit the `GIF_FILES` list at the top of the file
4. the background cycles through the list every 15 seconds

## preview

<img width="1920" height="1080" alt="radial menu" src="preview/radial.png" />
<img width="1920" height="1080" alt="radial menu hover" src="preview/radial-hover.png" />
<img width="1920" height="1080" alt="new game" src="preview/newgame.png" />
<img width="1920" height="1080" alt="servers" src="preview/servers.png" />
<img width="1920" height="1080" alt="addons" src="preview/addons.png" />
<img width="1920" height="1080" alt="dupes" src="preview/dupes.png" />
<img width="1920" height="1080" alt="saves" src="preview/saves.png" />
<img width="1920" height="1080" alt="demos" src="preview/demos.png" />
