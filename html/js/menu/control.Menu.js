
if (!IN_ENGINE)
{
	window.util = {
		MotionSensorAvailable: function() { return false; }
	}
}

var gScope = null;
var GamemodeDetails = {}
var MapIndex = {}

var subscriptions = new Subscriptions();

function MenuController( $scope, $rootScope )
{
	$rootScope.ShowBack = false;
	$scope.Version = "0";
	$scope.ProblemCount = 0;
	$scope.ProblemSeverity = 0;

	subscriptions.Init( $scope );

	gScope = $scope;

	gScope.Gamemode = "";

	$scope.ToggleGamemodes = function()
	{
		$( ".popup:not(.gamemode_list)" ).hide();
		$( ".gamemode_list" ).toggle();
	}

	$scope.ToggleLanguage = function()
	{
		$( ".popup:not(.language_list)" ).hide();
		$( ".language_list" ).toggle();
	}

	$scope.ToggleGames = function()
	{
		$( ".popup:not(.games_list)" ).hide();
		$( ".games_list" ).toggle();
	}

	$scope.TogglePopup = function( name )
	{
		$( ".popup:not("+name+")" ).hide();
		$( name ).toggle();
	}

	$scope.SelectGamemode = function( gm )
	{
		$scope.Gamemode = gm.name;
		$scope.GamemodeTitle = gm.title;
		lua.Run( "RunConsoleCommand( \"gamemode\", %s )", gm.name );

		$( ".gamemode_list" ).hide();
	}

	$scope.SelectLanguage = function( lang )
	{
		$rootScope.Language = lang;
		lua.Run( "RunConsoleCommand( \"gmod_language\", %s )", lang );

		$( ".language_list" ).hide();
	}

	$scope.MenuOption = function( btn, v )
	{
		lua.Run( "RunGameUICommand( %s )", v );
	}

	$scope.IfElse = function( b, a, c )
	{
		if ( b ) return a;
		return c;
	}

	//
	// Map List
	//
	$rootScope.MapList = [];
	$rootScope.MapListFav = {};
	$rootScope.AddonMapList = [];
	lua.Run( "UpdateMapList()" );

	//
	// Languages
	//
	$rootScope.Languages = []
	$rootScope.Language = "en";
	lua.Run( "UpdateLanguages()" );

	//
	// Game Mounts
	//
	$scope.GameMountChanged = function( mount )
	{
		var bMount = mount.mounted ? "true" : "false";
		lua.Run( "engine.SetMounted( %s, " + bMount + " )", String( mount.depot ) );
	}

	//
	// Controls
	//
	$scope.BackToGame = function()
	{
		lua.Run( "gui.HideGameUI()" );
	}

	$scope.ToggleServerFavorites = function( bAdd )
	{
		var bAdd = bAdd ? "true" : "false";
		lua.Run( "serverlist.AddCurrentServerToFavorites( " + bAdd + " )" );
	}

	$scope.Disconnect = function()
	{
		lua.Run( "RunConsoleCommand( 'disconnect' )" );
	}

	$scope.OpenWorkshopFile = function( id )
	{
		if ( !id ) return;

		gmod.OpenWorkshopFile( String( id ) );
	}

	$scope.OpenFolder = function( foldername )
	{
		lua.Run( "OpenFolder( %s )", String( foldername ) );
	}

	$scope.OpenWorkshop = function()
	{
		lua.Run( "steamworks.OpenWorkshop()" );
	}

	$scope.ShowNews = function()
	{
		if ( gScope.Branch != "unknown" ) return lua.Run( "gui.OpenURL( 'https://commits.facepunch.com/r/garrysmod.main' )" );

		lua.Run( "gui.OpenURL( 'http://gmod.facepunch.com/changes/' )" );
	}

	$scope.ToggleProblems = function()
	{
		lua.Run( "OpenProblemsPanel()" );
	}

	// InGame
	$scope.InGame = false;
	$scope.ShowFavButton = false;
	$scope.IsCurrentServerFav = false;

	// Kinect options
	$scope.kinect =
	{
		available: util.MotionSensorAvailable(),
		show_color: false,
		color_options: [ "topleft", "topright", "bottomleft", "bottomright" ],
		color: "bottomleft",
		size_options: [ "small", "medium", "large" ],
		color_size:	"medium",

		update: function()
		{
			// Start the kinect
			if ( $scope.kinect.show_color )
			{
				lua.Run( "motionsensor.Start()" );
			}

			if ( $scope.kinect.color == "topleft" )		{ lua.Run( "RunConsoleCommand( \"sensor_color_x\", \"32\" )" ); lua.Run( "RunConsoleCommand( \"sensor_color_y\", \"32\" )" ); }
			if ( $scope.kinect.color == "topright" )	{ lua.Run( "RunConsoleCommand( \"sensor_color_x\", \"-32\" )" ); lua.Run( "RunConsoleCommand( \"sensor_color_y\", \"32\" )" ); }
			if ( $scope.kinect.color == "bottomright" )	{ lua.Run( "RunConsoleCommand( \"sensor_color_x\", \"-32\" )" ); lua.Run( "RunConsoleCommand( \"sensor_color_y\", \"-32\" )" ); }
			if ( $scope.kinect.color == "bottomleft" )	{ lua.Run( "RunConsoleCommand( \"sensor_color_x\", \"32\" )" ); lua.Run( "RunConsoleCommand( \"sensor_color_y\", \"-32\" )" ); }

			if ( $scope.kinect.color_size == "small" ) { lua.Run( "RunConsoleCommand( \"sensor_color_scale\", \"0.4\" )" ); }
			if ( $scope.kinect.color_size == "medium" ) { lua.Run( "RunConsoleCommand( \"sensor_color_scale\", \"0.7\" )" ); }
			if ( $scope.kinect.color_size == "large" ) { lua.Run( "RunConsoleCommand( \"sensor_color_scale\", \"1.0\" )" ); }

			lua.Run( "RunConsoleCommand( \"sensor_color_show\", %s )", $scope.kinect.show_color ? "1" : "0" );
		}
	}

	util.MotionSensorAvailable( function( available ) {
		$scope.kinect.available = available;
	} );
}

function SetInGame( bInGame )
{
	gScope.InGame = bInGame;
	UpdateDigest( gScope, 50 );

	// Находим элементы фона
	var bg1 = document.getElementById("bg_layer_1");
	var bg2 = document.getElementById("bg_layer_2");
	var overlay = document.getElementById("bg_overlay");

	if (bInGame) {
		// Скрываем фон во время игры
		if (bg1) bg1.style.display = "none";
		if (bg2) bg2.style.display = "none";
		if (overlay) overlay.style.display = "none";
	} else {
		// Показываем фон в главном меню
		if (bg1) bg1.style.display = "block";
		if (bg2) bg2.style.display = "block";
		if (overlay) overlay.style.display = "block";
	}
}

function SetShowFavButton( bShow, bFav )
{
	gScope.ShowFavButton = bShow;
	gScope.IsCurrentServerFav = bFav;
	UpdateDigest( gScope, 50 );
}

function UpdateGamemodes( gm )
{
	gScope.Gamemodes = [];
	for ( var k in gm )
	{
		var gi = GetGamemodeInfo( gm[k].name );
		gi.title = gm[k].title
		gi.name = gm[k].name

		gScope.Gamemodes.push( gm[k] );
	}

	UpdateDigest( gScope, 50 );
}

function UpdateCurrentGamemode( gm )
{
	if ( gScope.Gamemode == gm ) return;

	gScope.Gamemode = gm;

	for ( var k in gScope.Gamemodes )
	{
		if ( gScope.Gamemodes[k].name == gm )
			gScope.GamemodeTitle = gScope.Gamemodes[k].title;
	}

	UpdateDigest( gScope, 50 );
}

function GetGamemodeInfo( name )
{
	var nameL = name.toLowerCase();
	if ( !GamemodeDetails[nameL] ) GamemodeDetails[nameL] = { title: name, name: nameL }

	return GamemodeDetails[nameL];
}

function ResetGamemodeInfo()
{
	GamemodeDetails = {};
}

function UpdateAddonMaps( inmaps )
{
	gScope.AddonMapList = inmaps;
	UpdateDigest( gScope, 50 );
}

function UpdateMaps( inmaps )
{
	var mapList = [];
	var favList = {};

	for ( var k in inmaps )
	{
		var order = k;
		if ( k == "Sandbox" ) order = "2";
		if ( k == "Favourites" ) order = "1";

		var maps = []
		for ( var v in inmaps[k] )
		{
			maps.push( inmaps[k][v] );
			MapIndex[ inmaps[k][v].toLowerCase() ] = true;
			if ( k == "Favourites" ) favList[ inmaps[k][v].toLowerCase() ] = true;
		}

		mapList.push(
		{
			order: order,
			category: k,
			maps: maps
		} )
	}

	gScope.MapList = mapList;
	gScope.MapListFav = favList;
	UpdateDigest( gScope, 50 );
}

function DoWeHaveMap( map )
{
	return MapIndex[map.toLowerCase()] || false;
}

function UpdateLanguages( lang )
{
	gScope.Languages = [];

	for ( var k in lang )
	{
		gScope.Languages.push( lang[k].substr( 0, lang[k].length - 4 ) )
	}
}

function UpdateLanguage( lang )
{
	gScope.Language = lang;
	gScope.$broadcast( "languagechanged" );
	UpdateDigest( gScope, 50 );
}

function UpdateGames( games )
{
	gScope.Games = [];

	for ( var k in games )
	{
		games[k].mounted	= games[k].mounted == 1;
		games[k].installed	= games[k].installed == 1;
		games[k].owned		= games[k].owned == 1;

		gScope.Games.push( games[k] )
	}

	UpdateDigest( gScope, 50 );
}

function UpdateVersion( version, netVersion, branch )
{
	GMOD_VERSION_INT = parseInt( netVersion.replace( /\./g, "" ) ); // For server browser

	gScope.Version	= version;
	gScope.Branch	= branch;

	UpdateDigest( gScope, 100 );
}

function SetProblemCount( num, severity )
{
	gScope.ProblemCount		= num;
	gScope.ProblemSeverity	= severity;

	UpdateDigest( gScope, 100 );
}

//
// Setup sounds..
//
$(document).on( "mouseenter", ".options a",			function() { lua.PlaySound( "garrysmod/ui_hover.wav" ); } );
$(document).on( "click", ".options a",				function() { lua.PlaySound( "garrysmod/ui_click.wav" ); } );
$(document).on( "mouseenter", ".noisy",				function() { lua.PlaySound( "garrysmod/ui_hover.wav" ); } );
$(document).on( "click", ".noisy",					function() { lua.PlaySound( "garrysmod/ui_click.wav" ); } );
$(document).on( "mouseenter", ".ui_sound_return",	function() { lua.PlaySound( "garrysmod/ui_hover.wav" ); } );
$(document).on( "click", ".ui_sound_return",		function() { lua.PlaySound( "garrysmod/ui_return.wav" ); } );



const gifList = [
    "https://i.pinimg.com/originals/68/9c/9c/689c9c215cfc7492ed7c64e6ccc1256c.gif",
    "https://i.pinimg.com/originals/36/cc/32/36cc321443a1c5b2bd759668bda0cbdb.gif",
    "https://i.pinimg.com/originals/62/07/c8/6207c8b0e5afff713d78e875828e6e26.gif",
    "https://i.pinimg.com/originals/8e/bf/ca/8ebfca2d1c99b8127921d4fc1f30e8ae.gif",

    "https://i.pinimg.com/originals/d1/96/46/d196463938585dde9b86bffc6cf27ee5.gif",
    "https://i.pinimg.com/originals/56/99/72/56997251efc58907f256159b2d8c3ae3.gif",
    "https://i.pinimg.com/originals/36/91/f7/3691f72bd4a1a9fe03021bc12842ea37.gif",
    "https://i.pinimg.com/originals/8c/76/b8/8c76b8f7bcadd7d5ab17dcf2a56f6f53.gif",

    "https://i.pinimg.com/originals/42/6d/77/426d77da9c0c9cebc29e7ed35e4c585d.gif",
    "https://i.pinimg.com/originals/c9/81/ce/c981cecb6aa58abdd1d819c7ef39b417.gif",

    //"https://i.pinimg.com/originals/08/cf/48/08cf4863cd27f36a349f9734e1e48b33.gif",
    "https://i.pinimg.com/originals/da/b6/3c/dab63cec43b22f79963db067bc9046f6.gif",
    "https://i.pinimg.com/originals/7a/e4/bf/7ae4bf7f5bb567a1d86b619319145cb2.gif",



    "https://i.pinimg.com/originals/a3/ca/a7/a3caa7d9deda71ad41b992299592690b.gif",
    "https://i.pinimg.com/originals/9a/15/0f/9a150f4edf3aaa3b5ec417fc970c5372.gif",
    //"https://i.pinimg.com/originals/85/d2/ab/85d2abbf0a3f7c82ab0de6e9ceec2c04.gif"
];

let currentGifIndex = 0;

function initAnimatedBackground() {
    let bg1 = document.getElementById("bg_layer_1");
    let bg2 = document.getElementById("bg_layer_2");
    let overlay = document.getElementById("bg_overlay");

    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "bg_overlay";
        overlay.className = "bg-overlay";
        document.body.prepend(overlay);
    }

    if (!bg1) {
        bg1 = document.createElement("div");
        bg1.id = "bg_layer_1";
        bg1.className = "bg-slide";
        document.body.prepend(bg1);
    }

    if (!bg2) {
        bg2 = document.createElement("div");
        bg2.id = "bg_layer_2";
        bg2.className = "bg-slide";
        document.body.prepend(bg2);
    }

    if (gifList.length === 0) return;

    currentGifIndex = Math.floor(Math.random() * gifList.length);
	bg1.style.backgroundImage = `url('${gifList[currentGifIndex]}')`;
    bg1.style.opacity = "1";

    setInterval(() => {
        currentGifIndex = (currentGifIndex + 1) % gifList.length;
        const nextGif = gifList[currentGifIndex];

        const activeBg = bg1.style.opacity === "1" ? bg1 : bg2;
        const hiddenBg = activeBg === bg1 ? bg2 : bg1;

        hiddenBg.style.backgroundImage = `url('${nextGif}')`;
        hiddenBg.style.opacity = "1";
        activeBg.style.opacity = "0";
    }, 15555);
}

window.addEventListener("DOMContentLoaded", initAnimatedBackground);