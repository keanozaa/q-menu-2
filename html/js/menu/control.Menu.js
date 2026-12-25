
const GIF_DIR = "gif/";

const GIF_FILES = [
    "0708c2137e21b55fc27070855df45714.gif",
    "08cf4863cd27f36a349f9734e1e48b33.gif",
    "183fb7dc262236a6d33603cf53b3759b.gif",
    "1e4216028e428c3bcd8375d9852d054d.gif",
    "3691f72bd4a1a9fe03021bc12842ea37.gif",
    "36cc321443a1c5b2bd759668bda0cbdb.gif",
    "56997251efc58907f256159b2d8c3ae3.gif",
    "6207c8b0e5afff713d78e875828e6e26.gif",
    "6603ef5317703a9e34b8fe9f35670add.gif",
    "689c9c215cfc7492ed7c64e6ccc1256c.gif",
    "6bbfa2a5f8505e4fdde32d513e109dbb.gif",
    "79274c2f6f2e94bfc9ed494c94fd2d51.gif",
    "7ae4bf7f5bb567a1d86b619319145cb2.gif",
    "8c76b8f7bcadd7d5ab17dcf2a56f6f53.gif",
    "a3caa7d9deda71ad41b992299592690b.gif",
    "b87ffa2f315f05652ed8dc23ba39bac4.gif",
    "ca9fe9e1c1aad2d7767cf7dfb9396540.gif",
    "d196463938585dde9b86bffc6cf27ee5.gif",
    "ebbab6efa9e653e5bc0ac897e90c914d.gif",
    "f4f1fd9023f2842c08f455372a7ba05e.gif",
    "f603637fbbe9d5679cae76c9e4bb5e9a.gif",
    "fba4d7932438b880f2117af97c182fa9.gif",
    "wave_purple.gif",
];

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
	if ( IN_ENGINE ) lua.Run( "RunConsoleCommand( \"gmod_language\", \"en\" )" );

	$rootScope.ShowBack = false;
	$scope.Version = "0";
	$scope.ProblemCount = 0;
	$scope.ProblemSeverity = 0;

	subscriptions.Init( $scope );

	gScope = $scope;

	gScope.Gamemode = "";

	$scope.ToggleGamemodes = function()
	{
		ToggleOnlyPopup( ".gamemode_list" );
	}

	$scope.ToggleLanguage = function()
	{
		ToggleOnlyPopup( ".language_list" );
	}

	$scope.ToggleGames = function()
	{
		ToggleOnlyPopup( ".games_list" );
	}

	$scope.TogglePopup = function( name )
	{
		ToggleOnlyPopup( name );
	}

	$scope.SelectGamemode = function( gm )
	{
		$scope.Gamemode = gm.name;
		$scope.GamemodeTitle = gm.title;
		lua.Run( "RunConsoleCommand( \"gamemode\", %s )", gm.name );

		HidePopup( ".gamemode_list" );
	}

	$scope.SelectLanguage = function( lang )
	{
		$rootScope.Language = lang;
		lua.Run( "RunConsoleCommand( \"gmod_language\", %s )", lang );

		HidePopup( ".language_list" );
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
	if ( document.body.classList ) document.body.classList.toggle( "ingame", !!bInGame );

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
document.addEventListener( "mouseover", function( e )
{
	var el = e.target.closest && e.target.closest( ".options a, .noisy, .ui_sound_return" );
	if ( el && !el.contains( e.relatedTarget ) ) lua.PlaySound( "garrysmod/ui_hover.wav" );
} );
document.addEventListener( "click", function( e )
{
	if ( e.target.closest && e.target.closest( ".options a, .noisy" ) ) lua.PlaySound( "garrysmod/ui_click.wav" );
	else if ( e.target.closest && e.target.closest( ".ui_sound_return" ) ) lua.PlaySound( "garrysmod/ui_return.wav" );
} );

function HidePopup( sel )
{
	var els = document.querySelectorAll( sel );
	for ( var i = 0; i < els.length; i++ ) els[i].style.display = "none";
}

function ToggleOnlyPopup( sel )
{
	var els = document.querySelectorAll( ".popup" );
	for ( var i = 0; i < els.length; i++ )
	{
		var m = els[i].matches || els[i].webkitMatchesSelector;
		if ( !m || !m.call( els[i], sel ) ) els[i].style.display = "none";
	}
	var target = document.querySelectorAll( sel );
	for ( var i = 0; i < target.length; i++ )
		target[i].style.display = ( target[i].style.display === "block" ) ? "none" : "block";
}



function initAnimatedBackground()
{
	var bg1 = document.getElementById( "bg_layer_1" );
	var bg2 = document.getElementById( "bg_layer_2" );
	var overlay = document.getElementById( "bg_overlay" );

	if ( !overlay )
	{
		overlay = document.createElement( "div" );
		overlay.id = "bg_overlay";
		overlay.className = "bg-overlay";
		document.body.prepend( overlay );
	}

	if ( !bg1 )
	{
		bg1 = document.createElement( "div" );
		bg1.id = "bg_layer_1";
		bg1.className = "bg-slide";
		document.body.prepend( bg1 );
	}

	if ( !bg2 )
	{
		bg2 = document.createElement( "div" );
		bg2.id = "bg_layer_2";
		bg2.className = "bg-slide";
		document.body.prepend( bg2 );
	}

	var gifList = [];
	for ( var i = 0; i < GIF_FILES.length; i++ )
	{
		var name = String( GIF_FILES[i] ).replace( /^.*[\/\\]/, "" );
		if ( !name ) continue;
		if ( !/\.gif$/i.test( name ) ) name += ".gif";
		gifList.push( GIF_DIR + name );
	}

	bg1.style.backgroundImage = "url('img/bg_dark.jpg')";
	bg1.style.opacity = "1";

	if ( gifList.length === 0 ) return;

	var currentGifIndex = Math.floor( Math.random() * gifList.length );
	var started = false;

	function showCurrent()
	{
		var img = new Image();
		img.onload = function ()
		{
			bg1.style.backgroundImage = "url('" + gifList[ currentGifIndex ] + "')";
		};
		img.src = gifList[ currentGifIndex ];
	}

	function cycleGif()
	{
		if ( document.hidden ) return;
		currentGifIndex = ( currentGifIndex + 1 ) % gifList.length;

		var activeBg = bg1.style.opacity === "1" ? bg1 : bg2;
		var hiddenBg = activeBg === bg1 ? bg2 : bg1;

		hiddenBg.style.backgroundImage = "url('" + gifList[ currentGifIndex ] + "')";
		hiddenBg.style.opacity = "1";
		activeBg.style.opacity = "0";

		setTimeout( function ()
		{
			if ( activeBg.style.opacity === "0" ) activeBg.style.backgroundImage = "none";
		}, 1300 );

		var preload = new Image();
		preload.src = gifList[ ( currentGifIndex + 1 ) % gifList.length ];
	}

	function startGifs()
	{
		if ( started ) return;
		started = true;
		showCurrent();
		setInterval( cycleGif, 15555 );
	}

	setTimeout( startGifs, 300 );
}

window.addEventListener( "DOMContentLoaded", initAnimatedBackground );