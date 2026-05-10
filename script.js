/*
note:
1.all picture use base64(normally 1.3x bigger size)
2.Use mobile or PC to run
3.PC move key "wasd" or arrow keys
*/

//need user select action

//need action animation

//click place not test

//player skill UI,effects not set

//Info:angle use PI
//quick unit change: when unit interval comes unit change

"use strict";
var canvas=document.querySelector('#canvas');
var ctx=canvas.getContext("2d");
var canvas_temp=document.querySelector('#canvas_temp');
var ctx_temp=canvas_temp.getContext("2d");

var base_w,base_h,normal_w,normal_h;

//helper
function DeepCopy(obj) {
  var result = Array.isArray(obj) ? [] : {};
  for (var key in obj) {
	if (obj.hasOwnProperty(key)) {
	  if (typeof obj[key] === 'object' && obj[key]!==null) {
		result[key] = DeepCopy(obj[key]);
	  } else {
		result[key] = obj[key];
	  }
	}
  }
  return result;
}

function ReturnDistance2(x1,y1,x2,y2){
  return (x1-x2)*(x1-x2) + (y1-y2)*(y1-y2);
}

function TestClose(x1,y1,x2,y2,range){
  if(Math.abs(x1-x2)<range && Math.abs(y1-y2)<range)return true;
  return false;
}

function CalculateAngle(x,y){
	var tresult={};
	
	if(x==0 && y==0){
		tresult={data:0,flag:false};
	}else{	
		tresult={data:Math.atan(y/x),flag:true};
		if(x<0){
			tresult.data+=Math.PI;
		}
	}
	
	return tresult;
}

//image
var GameImage={};
GameImage.data=[];
GameImage.newdata=function(type){
	GameImage.data.push(type);
}
GameImage.find=function(type){
	for(var i=0;i<GameImage.data.length;i++){
		if(GameImage.data[i]==type){
			var tobj=document.querySelector("#img-"+type);
			return {state:1,data:tobj};
		}
	}
	return {state:-1,data:null};
}
GameImage.newdata('Player');
GameImage.newdata('Grass');
GameImage.newdata('GrassFlower');
GameImage.newdata('Tree');
GameImage.newdata('Sheep');
GameImage.newdata('Cow');
GameImage.newdata('Wolf');
GameImage.newdata('Tiger');
GameImage.newdata('Zombie');
GameImage.newdata('Zombie-Archer');
GameImage.newdata('Zombie-Rocketer');
GameImage.newdata('Zombie-Shooter');
GameImage.newdata('Man');
GameImage.newdata('Man-Archer');
GameImage.newdata('Man-Rocketer');
GameImage.newdata('Man-Shooter');
GameImage.newdata('Coin-Creater');
GameImage.newdata('Turrent');
GameImage.newdata('Wall');
GameImage.newdata('Evil-Portal');
GameImage.newdata('Human-Portal');
GameImage.newdata('Nature-Portal');
GameImage.newdata('Food-Meat');
GameImage.newdata('Food-Rotten-Meat');
GameImage.newdata('Food-Apple');
GameImage.newdata('Food-Apple');
GameImage.newdata('Item-Exp');
GameImage.newdata('Item-Money');

GameImage.newdata('Blood1');
GameImage.newdata('Blood2');
GameImage.newdata('Blood3');
GameImage.newdata('Blood4');

GameImage.newdata('Cloud1');
GameImage.newdata('Cloud2');
GameImage.newdata('Cloud3');

GameImage.newdata('Snow1');
GameImage.newdata('Snow2');
GameImage.newdata('Snow3');
GameImage.newdata('Snow4');
GameImage.newdata('Snow5');
GameImage.newdata('Snow6');
GameImage.newdata('Snow7');

GameImage.newdata('Tornado');
GameImage.newdata('Typhoon');
GameImage.newdata('Earthquake1');
GameImage.newdata('Earthquake2');

//UI

//Dead_Msg
function Dead_Msg(flag){
	var tobj=document.querySelector("#Dead_Msg");
	if(flag){
		tobj.style.opacity=1;
	}else{
		tobj.style.opacity=0;
	}
}

//Money Change
var UI_Money_timer;
function UI_Money_Change(number){
	var tobj=document.querySelector("#Money_icon_msg");
	tobj.innerHTML=number;
	
	var tobj_display=document.querySelector("#Money_icon_animation");
	tobj_display.style.opacity=1;
	tobj_display.style.top="-2vw";
	
	var tobj_shop_money_display=document.querySelector("#player_money_number");
	tobj_shop_money_display.innerHTML=number;
	
	clearTimeout(UI_Money_timer);
	UI_Money_timer=setTimeout(function(){
		var tobj_display=document.querySelector("#Money_icon_animation");
		tobj_display.style.opacity=0;
		tobj_display.style.top="2vw";
	},200);
}

//UI_shop

var UI_shop_multiply=1;
function UI_shop_multiply_change(){
	switch(UI_shop_multiply){
		case 1:
			UI_shop_multiply=10;
		break;
		case 10:
			UI_shop_multiply=100;
		break;
		case 100:
			UI_shop_multiply=1000;
		break;
		case 1000:
			UI_shop_multiply="All";
		break;
		default:
			UI_shop_multiply=1;
	}
	//change display
	var tobj=document.querySelector("#shop_multiply");
	var thtml=UI_shop_multiply;
	if(thtml!="All")thtml+="X";
	tobj.innerHTML=thtml;
}

var UI_shop_purchase_total=0;
var shop_list={};
shop_list.data=[];
shop_list.add=function(obj){
	shop_list.data.push(obj);
}
shop_list.add({type:"Exp",cost:1});
shop_list.add({type:"HPmax",cost:2});
shop_list.add({type:"HGmax",cost:2});
shop_list.add({type:"HP",cost:5});
shop_list.add({type:"HG",cost:5});
shop_list.add({type:"Coin-Creater",cost:20});
shop_list.add({type:"Wall",cost:5});
shop_list.add({type:"Turrent",cost:10});
shop_list.add({type:"Weed-Killer",cost:3});
shop_list.find=function(type){
	for(var i=0;i<shop_list.data.length;i++){
		if(type==shop_list.data[i].type){
			return shop_list.data[i].cost;
		}
	}
	return 0;
}

var buy_list={};
buy_list.data=[];
buy_list.first=function(){
	buy_list.data=[];
}
buy_list.change=function(type,number){
	for(var i=0;i<buy_list.data.length;i++){
		if(buy_list.data[i].type==type){
			buy_list.data[i].number+=number;
			if(buy_list.data[i].number<=0){
				buy_list.data.splice(i,1);
			}else if(buy_list.data[i].number>9999){
				buy_list.data[i].number=9999;
			}
			return;
		}
	}
	if(number<=0)return;
	if(number<=9999){
		buy_list.data.push({type:type,number:number});
	}else{
		buy_list.data.push({type:type,number:9999});
	}
}
buy_list.find=function(type){
	for(var i=0;i<buy_list.data.length;i++){
		if(buy_list.data[i].type==type){
			return buy_list.data[i].number;
		}
	}
	return 0;
}
buy_list.total=function(){
	var total=0;
	for(var i=0;i<buy_list.data.length;i++){
		total+=shop_list.find(buy_list.data[i].type)*buy_list.data[i].number;
	}
	return total;
}

function UI_shop_reset(){
	//shop_container_center
	/*
	<div class="shop_item_full_bg">
		<div class="shop_item_top">
			<div class="shop_item_bg">
				<div class="shop_item_pic"></div>
				<div class="shop_item_cost_bg">
					<div class="shop_item_cost_money">100</div>
					<div class="shop_item_cost_money_pic money_pic"></div>
				</div>
			</div>
		</div>
		<div class="shop_item_bottom">
			<div class="shop_add_btn">
				<div class="shop_add_btn_pic"></div>
			</div>
			<div class="shop_minus_btn">
				<div class="shop_minus_btn_pic"></div>
			</div>
			<div class="shop_item_count">20</div>
		</div>
	</div>
	*/

	var tobj=document.querySelector(".shop_container_center");
	var tHTML="";
	for(var i=0;i<shop_list.data.length;i++){
		tHTML+='<div class="shop_item_full_bg">';
			tHTML+='<div class="shop_item_top">';
				tHTML+='<div class="shop_item_bg">';
					//tHTML+='<div class="shop_item_pic '+'shop_item_'+shop_list.data[i].type+'">'+shop_list.data[i].type+'</div>';
					tHTML+='<div class="shop_item_pic '+'shop_item_'+shop_list.data[i].type+'"></div>';
					tHTML+='<div class="shop_item_cost_bg">';
						tHTML+='<div class="shop_item_cost_money">'+shop_list.data[i].cost+'</div>';
						tHTML+='<div class="shop_item_cost_money_pic money_pic"></div>';
					tHTML+='</div>';
				tHTML+='</div>';
			tHTML+='</div>';
			tHTML+='<div class="shop_item_bottom">';
				tHTML+='<div class="shop_add_btn" onclick="UI_shop_change('+"'"+shop_list.data[i].type+"'"+','+1+')">';
					tHTML+='<div class="shop_add_btn_pic"></div>';
				tHTML+='</div>';
				tHTML+='<div class="shop_minus_btn" onclick="UI_shop_change('+"'"+shop_list.data[i].type+"'"+',-'+1+')">';
					tHTML+='<div class="shop_minus_btn_pic"></div>';
				tHTML+='</div>';
				tHTML+='<div class="shop_item_count" id="shop_item_type'+shop_list.data[i].type+'">0</div>';
			tHTML+='</div>';
		tHTML+='</div>';
	}
	
	tHTML+='<div class="shop_item_full_bg zero_opacity"></div>';
	
	tobj.innerHTML=tHTML;
	
	buy_list.first();
	
	var tobj=document.querySelector("#shop_total_number");
	tobj.innerHTML=buy_list.total();
}

function UI_shop_change(type,number){
	var tnumber=number;
	if(UI_shop_multiply=="All"){
		tnumber*=Math.floor(Player.money/shop_list.find(type));
	}else{
		tnumber*=UI_shop_multiply;
	}

	buy_list.change(type,tnumber);
	var tobj=document.querySelector("#shop_item_type"+type);
	tobj.innerHTML=buy_list.find(type);	
	
	var tobj=document.querySelector("#shop_total_number");
	tobj.innerHTML=buy_list.total();
}

function UI_shop_purchase(){
	var total=buy_list.total();
	if(Player.money>=total){
		Player.money-=total;
		UI_Money_Change(Player.money);
		
		for(var i=0;i<buy_list.data.length;i++){
			Player.backpack_change(buy_list.data[i].type,buy_list.data[i].number);
		}
		UI_shop_reset();	
	}else{
		//display warning
		var tobj=document.querySelector(".player_money_bg");
		tobj.style="background:#ff0000;";
		setTimeout(function(){
			tobj.style="";
		},100);
		setTimeout(function(){
			tobj.style="background:#ff0000;";
		},200);
		setTimeout(function(){
			tobj.style="";
		},300);
	}
}

//UI_backpack

var UI_backpack_multiply=1;
function UI_backpack_multiply_change(){
	switch(UI_backpack_multiply){
		case 1:
			UI_backpack_multiply=10;
		break;
		case 10:
			UI_backpack_multiply=100;
		break;
		case 100:
			UI_backpack_multiply=1000;
		break;
		case 1000:
			UI_backpack_multiply="All";
		break;
		default:
			UI_backpack_multiply=1;
	}
	//change display
	var tobj=document.querySelector("#backpack_multiply");
	var thtml=UI_backpack_multiply;
	if(thtml!="All")thtml+="X";
	tobj.innerHTML=thtml;
}

function UI_backpack_reset(){
	//backpack_container
	/*
	<div class="backpack_item_full_bg">
		<div class="backpack_item_pic">A</div>
		<div class="backpack_item_number">1</div>
	</div>
	*/
	
	var tobj=document.querySelector(".backpack_container");
	var tHTML="";
	for(var i=0;i<Player.backpack.length;i++){
		tHTML+='<div class="backpack_item_full_bg">';
			//tHTML+='<div class="backpack_item_pic">'+Player.backpack[i].type+'</div>';
			tHTML+='<div class="backpack_item_pic shop_item_'+Player.backpack[i].type+'"></div>';
			tHTML+='<div class="backpack_item_number">'+Player.backpack[i].number+'</div>';
			tHTML+='<div class="backpack_item_use" onclick="Player.backpack_use('+"'"+Player.backpack[i].type+"'"+')">Use</div>';
		tHTML+='</div>';
	}
	
	tHTML+='<div class="backpack_item_full_bg zero_opacity"></div>';
	tHTML+='<div class="backpack_item_full_bg zero_opacity"></div>';
	tHTML+='<div class="backpack_item_full_bg zero_opacity"></div>';
	
	tobj.innerHTML=tHTML;
}

//UI_skills

function UI_skills_reset(){
	var tobj=document.querySelector(".skills_container");
	var tHTML="";
	for(var i=0;i<Player.skills.length;i++){
		tHTML+='<div class="backpack_item_full_bg">';
			//tHTML+='<div class="backpack_item_pic">'+Player.backpack[i].type+'</div>';
			tHTML+='<div class="backpack_item_pic skill_item_'+Player.skills[i].type+'"></div>';
			tHTML+='<div class="backpack_item_number">'+Player.skills[i].level+'</div>';
			tHTML+='<div class="backpack_item_use" onclick="Player.skill.learn('+"'"+Player.skills[i].type+"'"+')">Learn</div>';
		tHTML+='</div>';
	}
	
	tHTML+='<div class="backpack_item_full_bg zero_opacity"></div>';
	tHTML+='<div class="backpack_item_full_bg zero_opacity"></div>';
	tHTML+='<div class="backpack_item_full_bg zero_opacity"></div>';
	
	tobj.innerHTML=tHTML;
}

//UI_settting

function UI_setting_reset(){
	//setting_container
	/*
	<div class="setting_item_bg">
		<div class="setting_button"><div class="setting_button_change">Off</div></div>
		<div class="setting_text">Blood</div>
	</div>
	*/
	
	var tobj=document.querySelector(".setting_container");
	var tHTML="";

	for(var i=0;i<Player.setting.data.length;i++){
		tHTML+='<div class="setting_item_bg">';
			if(Player.setting.data[i].flag){
				tHTML+='<div class="setting_button" onclick="UI_change_setting('+"'"+Player.setting.data[i].type+"'"+')"><div id="setting_'+Player.setting.data[i].type+'"  class="setting_button_change" style="left:1vw;background:#33ee33">ON</div></div>';
			}else{
				tHTML+='<div class="setting_button" onclick="UI_change_setting('+"'"+Player.setting.data[i].type+"'"+')"><div id="setting_'+Player.setting.data[i].type+'" class="setting_button_change" style="left:12vw;">OFF</div></div>';
			}
			tHTML+='<div class="setting_text">'+Player.setting.data[i].type+'</div>';
		tHTML+='</div>';
	}
	
	tHTML+='<div class="setting_item_bg zero_opacity"></div>';
	tHTML+='<div class="setting_item_bg zero_opacity"></div>';
	
	tobj.innerHTML=tHTML;
}

function UI_change_setting(type){
	Player.setting.change(type);
	var tobj=document.querySelector("#setting_"+type);
	if(Player.setting.find(type)){
		tobj.style="left:1vw;background:#33ee33";
		tobj.innerHTML="ON";
	}else{
		tobj.style="left:12vw";
		tobj.innerHTML="OFF";
	}
}

//toast
var toast_timer;
function toast(msg,color){
	var tobj=document.querySelector("#toast");
	tobj.style.color=color;
	tobj.style.opacity=1;	
	tobj.innerHTML=msg;
	clearTimeout(toast_timer);
	toast_timer=setTimeout(function(){
		var tobj=document.querySelector("#toast");
		tobj.style.opacity=0;
		tobj.style.color="#fff";
	},2000)
}

//move_pad
var move_pad={k:0,dx:0,dy:0,flag:false};

//mobile use
document.getElementById("move_pad").ontouchstart=function(e){
	e.preventDefault();
	move_pad_move_flag(true);
};
document.getElementById("move_pad").ontouchend=function(e){
	e.preventDefault();
	move_pad_move_flag(false);
};

//PC use
document.getElementById("move_pad").onmousedown=function(e){
	e.preventDefault();
	move_pad_move_flag(true);
};
document.getElementById("move_pad").onmouseup=function(e){
	e.preventDefault();
	move_pad_move_flag(false);
};

//PC keypad use
var keypad=[false,false,false,false];//wsad
document.onkeydown=function(event){
	var e = event || window.event || arguments.callee.caller.arguments[0];
	
	//w
	if(e && e.keyCode==38 || e.keyCode==87){
		keypad[0]=1;
	}
	
	//s
	if(e && e.keyCode==40 || e.keyCode==83){
		keypad[1]=1;
	}
	
	//a
	if(e && e.keyCode==37 || e.keyCode==65){
		keypad[2]=1;
	}
	
	//d
	if(e && e.keyCode==39 || e.keyCode==68){
		keypad[3]=1;
	}

	move_pad_keypad();
};

document.onkeyup=function(event){
	var e = event || window.event || arguments.callee.caller.arguments[0];
	
	//w
	if(e && e.keyCode==38 || e.keyCode==87){
		keypad[0]=0;
	}
	
	//s
	if(e && e.keyCode==40 || e.keyCode==83){
		keypad[1]=0;
	}
	
	//a
	if(e && e.keyCode==37 || e.keyCode==65){
		keypad[2]=0;
	}
	
	//d
	if(e && e.keyCode==39 || e.keyCode==68){
		keypad[3]=0;
	}

	move_pad_keypad();
};

function move_pad_keypad(){
	var tflag=false;
	for(var i=0;i<keypad.length;i++){
		if(keypad[i]){
			tflag=true;
			break;
		}
	}
	
	//change move_pad opacity
	var tobj=document.querySelector("#move_pad");
	
	if(!tflag){
		move_pad_move_flag(false);
		tobj.style.opacity=1;
		return;
	}
	
	var tdy=-keypad[0]+keypad[1];
	var tdx=-keypad[2]+keypad[3];
	
	move_pad.k=1;
	move_pad.dx=tdx;
	move_pad.dy=tdy;
	
	tobj.style.opacity=0;
	move_pad_move_flag(true);
}

function move_pad_move_flag(flag){
	move_pad.flag=flag;
}
function move_pad_move(e,platform){
	
	if(!move_pad.flag)return;
	
	var tx,ty;
	
	switch(platform){
		case "mobile":
			tx=e.touches[0].clientX-normal_w*13/window.devicePixelRatio;
			ty=-(base_h/window.devicePixelRatio-e.touches[0].clientY-normal_w*13/window.devicePixelRatio);
		break;
		case "pc":
			tx=e.clientX-normal_w*13/window.devicePixelRatio;
			ty=-(base_h/window.devicePixelRatio-e.clientY-normal_w*13/window.devicePixelRatio);
		break;
	}
	
	var td=Math.sqrt(tx*tx+ty*ty);
	
	//standard distance
	var sd=7*normal_w/window.devicePixelRatio;
	
	//speed
	var tk=td/sd;
	
	if(tk>1){
		tx=7*normal_w/window.devicePixelRatio*tx/td;
		ty=7*normal_w/window.devicePixelRatio*ty/td;
		tk=1;
	}else if(td<normal_w/window.devicePixelRatio){
		tx=0;
		ty=0;
		tk=0;
	}	
	
	
	//change number
	move_pad.k=tk;
	if(tk>0){
		move_pad.dx=tx/sd;
		move_pad.dy=ty/sd;	
	}else{
		move_pad.dx=0;
		move_pad.dy=0;
	}
	
	
	//change display
	var tobj=document.querySelector('#move_center');
	
	tobj.style.left="calc(4vw + "+tx+"px)";
	tobj.style.bottom="calc(4vw + "+(-ty)+"px)";
}

//window resize
function windowResize(){

	base_w=window.innerWidth*window.devicePixelRatio;
	base_h=window.innerHeight*window.devicePixelRatio;
	
	var tcanvas=document.querySelectorAll('canvas');
	for(var i=0;i<tcanvas.length;i++){
		tcanvas[i].style='transform: scale('+1/window.devicePixelRatio+')';
		tcanvas[i].style.width  = base_w+'px';
		tcanvas[i].style.height = base_h+'px'; 
		tcanvas[i].width=base_w;
		tcanvas[i].height=base_h;
	}
	
	normal_w=base_w/100;
	normal_h=base_h/100;
	
	//reset shop flex-direction
	var tobj1=document.querySelector(".shop_container_center");
	var tobj2_list=document.querySelectorAll(".shop_item_full_bg");
	if(normal_w>normal_h && normal_w<1.4*normal_h){
		tobj1.style="flex-direction:cloumn;height:calc(100vh - 14vw);";
	}else{
		tobj1.style="flex-direction:row;max-height:calc(100vh - 14vw);";
	}
	
	
}
windowResize();

window.onresize = function() {
	windowResize();
};


//mouse events
var mouse_data={down:{x:-1,y:-1},move:{x:-1,y:-1},state:"none"};

window.onmousedown=function(e){
	var x=e.x;
	var y=e.y;
	
	mouse_data.state="down";
	mouse_data.down.x=x;
	mouse_data.down.y=y;
}

window.onmousemove=function(e){
	var x=e.x;
	var y=e.y;
	
	mouse_data.move.x=x;
	mouse_data.move.y=y;
	
	if(mouse_data.state=="down" || mouse_data.state=="drag"){
		mouse_data.state="drag";
    
   User.x=(mouse_data.move.x-mouse_data.down.x)/User.zoom+User.oldx;
   User.y=(mouse_data.move.y-mouse_data.down.y)/User.zoom+User.oldy;
	}else{
		mouse_data.state="move";
	}	
}

window.onmouseup=function(e){
  var x=e.x;
  var y=e.y;
	
  mouse_data.state="none";
  
  User.oldx=User.x;
  User.oldy=User.y;
}

//touch events
window.ontouchstart=function(e){	
	var x=e.touches[0].clientX*window.devicePixelRatio;
	var y=e.touches[0].clientY*window.devicePixelRatio;
	
	mouse_data.state="down";
	mouse_data.down.x=x;
	mouse_data.down.y=y;	
}

window.ontouchmove=function(e){

	var x=e.touches[0].clientX*window.devicePixelRatio;
	var y=e.touches[0].clientY*window.devicePixelRatio;
	
	mouse_data.move.x=x;
	mouse_data.move.y=y;
	
	if(mouse_data.state=="down" || mouse_data.state=="drag"){
		mouse_data.state="drag";
    
   User.x=(mouse_data.move.x-mouse_data.down.x)/User.zoom+User.oldx;
   User.y=(mouse_data.move.y-mouse_data.down.y)/User.zoom+User.oldy;
	}else{
		mouse_data.state="move";
	}	
}

window.ontouchend=function(e){	
  mouse_data.state="none";

  User.oldx=User.x;
  User.oldy=User.y;
}

const BlockSize=10;
const Sight=40;

var User={x:0,y:0,oldx:0,oldy:0,zoom:4};

var World={};
World.weather="Sunny";
World.weather_list=["Rainy","Sunny","Cloudy","Snowy"];
World.weather_change=function(){
	if(Math.random()<0.9996)return;
	
	var trandom=Math.random();
	
	switch(World.season){
		case "Spring":
			if(trandom<0.3){World.weather="Cloudy";break;}
			if(trandom<0.8){World.weather="Sunny";break;}
			if(trandom<1.1){World.weather="Rainy";break;}
		break;
		case "Summer":
			if(trandom<0.5){World.weather="Sunny";break;}
			if(trandom<0.8){World.weather="Rainy";break;}
			if(trandom<1.1){World.weather="Cloudy";break;}
		break;
		case "Autumn":
			if(trandom<0.5){World.weather="Cloudy";break;}
			if(trandom<0.7){World.weather="Rainy";break;}
			if(trandom<1.1){World.weather="Sunny";break;}
		break;
		case "Winter":
			if(trandom<0.5){World.weather="Snowy";break;}
			if(trandom<0.6){World.weather="Rainy";break;}
			if(trandom<0.8){World.weather="Sunny";break;}
			if(trandom<1.1){World.weather="Cloudy";break;}
		break;
	}
}

World.season="Spring";
World.season_list=["Spring","Summer","Autumn","Winter"];
World.season_start=Math.floor(new Date().getTime()/1000);
World.season_change=function(){
	var time_now=Math.floor(new Date().getTime()/1000);
	var dt=time_now-World.season_start;
	
	var tresult=World.season_list[Math.floor(dt/300) % 4];
	
	if(tresult!=World.season){
		World.season=tresult;
		switch(World.season){
			case "Spring":
				toast(World.season+" Comes","#4db135");
			break;
			case "Summer":
				toast(World.season+" Comes","#771e1a");
			break;
			case "Autumn":
				toast(World.season+" Comes","#d59017");
			break;
			case "Winter":
				toast(World.season+" Comes","#0294d0");
			break;
		}
	}
}

World.diaster="";
World.diaster_list=["Tornado","Typhoon","Earthquake"];
World.diaster_change=function(){
	if(World.diaster==""){
		if(Math.random()>0.99 && Math.random()>0.99){
			World.diaster=World.diaster_list[Math.floor(Math.random()*World.diaster_list.length)];
			toast(World.diaster,"#b50909");
		}
	}else{
		if(Math.random()>0.99 && Math.random()>0.9){
			World.diaster="";
		}
	}
}

var BlockUnit={data:[]};//{x,y,Unit[]} x,y is for block position
BlockUnit.search=function(blockx,blocky){
	for(var i=0;i<BlockUnit.data.length;i++){
		if(BlockUnit.data[i].x==blockx && BlockUnit.data[i].y==blocky){
			return i;
		}
	}
	return -1;
}
BlockUnit.unittoblock=function(){
	function xytoblockxy(x,y){
		var tx=Math.floor(x/BlockSize+0.5);
		var ty=Math.floor(y/BlockSize+0.5);
		return {blockx:tx,blocky:ty};
	}
	for(var i=0;i<Unit.length;i++){
		var tblockxy=xytoblockxy(Unit[i].x,Unit[i].y);
		var tblockx=tblockxy.blockx;
		var tblocky=tblockxy.blocky;
		
		var searchindex=BlockUnit.search(tblockx,tblocky);
		
		if(searchindex==-1){
			BlockUnit.data.push({x:tblockx,y:tblocky,Unit:[]});
			BlockUnit.data[BlockUnit.data.length-1].Unit.push(Unit[i]);
		}else{
			BlockUnit.data[searchindex].Unit.push(Unit[i]);
		}
	}
}
BlockUnit.getunit=function(x,y){
	
	//BlockUnit.data[i] {x,y,Unit[]}
	var unit_list=[];
	var dx,dy;
	function add_list(list,addlist){
		for(var i=0;i<addlist.length;i++){
			list.push(addlist[i]);
		}
	}
	
	//change point to block position	
	var minx=x-Sight;
	var miny=y-Sight;
	var maxx=x+Sight;
	var maxy=y+Sight;
	
	var mindx=Math.floor(minx/BlockSize-0.5);
	var mindy=Math.floor(miny/BlockSize-0.5);
	var maxdx=Math.ceil(maxx/BlockSize+0.5);
	var maxdy=Math.ceil(maxy/BlockSize+0.5);
	
	function create_block(x,y){
		First_In_Block(x,y);
		BlockUnit.data.push({x:x,y:y,Unit:[]});
	}
	
	//get block unit data || get into Unit[]
	for(var xi=mindx;xi<=maxdx;xi++){
		for(var yi=mindy;yi<=maxdy;yi++){
			var tindex=BlockUnit.search(xi,yi);
			if(tindex==-1){
				create_block(xi,yi);//data into Unit[]
			}else{
				BlockToUnit(tindex)//take out block unit data into Unit[]
				BlockUnit.data[tindex].used_flag=true;
			}
		}
	}
	
	ClearUsedBlock();
	
	//clear used Block
	function ClearUsedBlock(){
		for(var i=0;i<BlockUnit.data.length;i++){
			if(BlockUnit.data[i].used_flag){
				BlockUnit.data[i].Unit=[];
				BlockUnit.data[i].used_flag=false;
			}
		}
	}
	
	function BlockToUnit(index){
		for(var i=0;i<BlockUnit.data[index].Unit.length;i++){
			Unit.push(BlockUnit.data[index].Unit[i]);
		}
	}
	
	return;//all result go into Unit[]
}

var Unit=[];//after use block map,unit into 'BlockUnit.search()' result
var UnitMax=2000;

var Player={};
Player.exp=0;
Player.level=0;
Player.money=0;

Player.skills=[{type:"expex",level:0},{type:"movespeed",level:0},{type:"moneyex",level:0},{type:"atkspeed",level:0},{type:"liferegen",level:0},{type:"loot",level:0}];

Player.skill={};
Player.skill.learn=function(type){
	for(var i=0;i<Player.skills.length;i++){
		if(Player.skills[i].type==type){
			if(Player.level_change(-Player.skills[i].level-1)){
				Player.skills[i].level++;
				UI_skills_reset();
				return true;
			}else{
				toast('Need '+(Player.skills[i].level+1)+' Level','#fff');
				return false;
			}
		}
	}
}

Player.skill.find=function(type){
	for(var i=0;i<Player.skills.length;i++){
		if(Player.skills[i].type==type){
			return Player.skills[i].level;
		}
	}
	return 0;
}

Player.backpack=[];
Player.setting={data:[]};
Player.setting.find=function(type){
	for(var i=0;i<Player.setting.data.length;i++){
		if(Player.setting.data[i].type==type)return Player.setting.data[i].flag;
	}
	return false;
}
Player.setting.change=function(type){
	for(var i=0;i<Player.setting.data.length;i++){
		if(Player.setting.data[i].type==type){
			Player.setting.data[i].flag=!Player.setting.data[i].flag;
			return true;
		}
	}
	return false;
}
Player.setting.newset=function(type,flag){
	Player.setting.data.push({type:type,flag:flag});
}

Player.setting.newset("Blood",false);

Player.exp_display_change=function(){
	var tobj_progress=document.querySelector("#level_progress");
	var tobj_msg=document.querySelector("#level_msg");
	
	var tnext_level_exp=(Player.level*2+1)*10;
	tobj_msg.innerHTML="Level "+Player.level+" Exp "+ Player.exp+"/"+tnext_level_exp;
	
	tobj_progress.style.width=Player.exp/tnext_level_exp*100+"%";
}

Player.exp_reset=function(){
	Player.exp=0;
	Player.level=0;
	
	Player.exp_display_change();
}

Player.exp_change=function(number){
	Player.exp+=number;
	
	var next_level_exp=(Player.level*2+1)*10;
	if(Player.exp>next_level_exp){
		Player.exp-=next_level_exp;
		Player.level++;
		toast("Level Up!","#006600");
	}
	
	Player.exp_display_change();
}

Player.level_change=function(number){
	var next_level_exp=(Player.level*2+1)*10;

	var exp_k=Player.exp/next_level_exp;
	
	if(Player.level+number<0)return false;
	
	Player.level+=number;
	
	next_level_exp=(Player.level*2+1)*10;
	
	Player.exp=Math.floor(exp_k*next_level_exp);
	
	Player.exp_display_change();
	
	return true;
}

Player.money_change=function(number){
	Player.money+=number;
	UI_Money_Change(Player.money);
}

Player.backpack_change=function(type,number){
	for(var i=0;i<Player.backpack.length;i++){
		if(Player.backpack[i].type==type){
			var tnumber=Player.backpack[i].number+number;
			if(tnumber<0)return false;
			if(tnumber==0){
				Player.backpack.splice(i,1);
				return true;
			}
			Player.backpack[i].number=tnumber;
			return true;
		}
	}
	if(number<0)return false;
	Player.backpack.push({type:type,number:number});
}

Player.backpack_find=function(type){
	for(var i=0;i<Player.backpack.length;i++){
		if(Player.backpack[i].type==type){
			return Player.backpack[i].number;
		}
	}
	return 0;
}

Player.backpack_use=function(type){
	if(Player.backpack_find(type)>=1){
		var tindex=Find_Player_Index();
		if(tindex<0)return false;
		var tresult;
		
		var times;
		if(UI_backpack_multiply=="All"){
			times=Player.backpack_find(type);
		}else{
			if(UI_backpack_multiply>Player.backpack_find(type)){
				times=Player.backpack_find(type);
			}else{
				times=UI_backpack_multiply;
			}
		}
		
		var fail_flag=false;
		for(var i=0;i<times;i++){
			switch(type){
				case "HPmax":
					Unit[tindex].HPmax++;
				break;
				case "Exp":
					Player.exp_change(1);
				break;
				case "HGmax":
					Unit[tindex].hungermax++;
				break;
				case "HP":
					Unit[tindex].HP+=Unit[tindex].HPmax/3;
				break;
				case "HG":
					Unit[tindex].hunger+=Unit[tindex].hungermax/3;
				break;
				case "Coin-Creater":
					tresult=CreateUnitWithPlace("Coin-Creater",Unit[tindex].x,Unit[tindex].y);
					if(tresult.state==-1){
						toast("Fail to Use Item","#fff");
						fail_flag=true;
					}
				break;
				case "Turrent":
					tresult=CreateUnitWithPlace("Turrent",Unit[tindex].x,Unit[tindex].y);
					if(tresult.state==-1){
						toast("Fail to Use Item","#fff");
						fail_flag=true;
					}
				break;
				case "Wall":
					tresult=CreateUnitWithPlace("Wall",Unit[tindex].x,Unit[tindex].y);
					if(tresult.state==-1){
						toast("Fail to Use Item","#fff");
						fail_flag=true;
					}
				break;
				case "Weed-Killer":
					tresult=CreateUnitWithPlace("Weed-Killer",Unit[tindex].x,Unit[tindex].y);
					if(tresult.state==-1){
						toast("Fail to Use Item","#fff");
						fail_flag=true;
					}
				break;
				default:
				fail_flag=true;
			}
			if(!fail_flag){
				Player.backpack_change(type,-1);
			}else{
				break;
			}
		}
		
		UI_backpack_reset();
		if(fail_flag)return false;
		return true;
	}
	return false;
}

//all unit copy from unit origin
var UnitOrigin={data:[]};
UnitOrigin.New=function(obj){
  UnitOrigin.data.push(obj);
}
UnitOrigin.Find=function(type){
  for(var i=0;i<UnitOrigin.data.length;i++){
    if(UnitOrigin.data[i].type==type){
      return {state:1,msg:"success find unit_origin",data:DeepCopy(UnitOrigin.data[i])};
    }
  }
  return {state:-1,msg:"can't find unit_origin",data:{}};
}

UnitOrigin.New({team:1,type:"Player",x:0,y:0,size:1,color:"#3333ee",state:"none",vx:0,vy:0,vmax:0.1,amax:0.05,layer:2,drawtype:"Circle",HP:20,HPmax:20,block:false,deco:false,ghost:false,angle:0,behavior:"Player",interval:0,intervalmax:20,change_interval:0,change_intervalmax:0,hunger:10,hungermax:20,accurate:10,state_display:true,count:1});

UnitOrigin.New({team:-1,type:"Grass",x:0,y:0,size:0.8,color:"#33ee33",state:"seed",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:false,ghost:false,angle:0,behavior:"Plant",interval:0,intervalmax:200,change_interval:0,change_intervalmax:100,count:1,space:true});
UnitOrigin.New({team:-1,type:"GrassFlower",x:0,y:0,size:0.8,color:"#33ee33",state:"seed",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:false,ghost:false,angle:0,behavior:"Plant",interval:0,intervalmax:200,change_interval:0,change_intervalmax:100,count:1,space:true});
UnitOrigin.New({team:-1,type:"Tree",x:0,y:0,size:3,color:"#481503",state:"seed",vx:0,vy:0,vmax:0,amax:0,layer:3,drawtype:"Circle",HP:10,HPmax:10,block:true,deco:false,ghost:false,angle:0,behavior:"Plant",interval:0,intervalmax:500,change_interval:0,change_intervalmax:100,count:1,space:true});
UnitOrigin.New({team:0,type:"Sheep",x:0,y:0,size:2,color:"#666666",state:"none",vx:0,vy:0,vmax:0.08,amax:0.03,layer:2,drawtype:"Circle",HP:5,HPmax:5,block:false,deco:false,ghost:false,angle:0,behavior:"Animal_Plant_Eating",interval:0,intervalmax:50,change_interval:0,change_intervalmax:20,hunger:10,hungermax:20,state_display:true,count:1});
UnitOrigin.New({team:0,type:"Cow",x:0,y:0,size:2,color:"#999999",state:"none",vx:0,vy:0,vmax:0.08,amax:0.03,layer:2,drawtype:"Circle",HP:5,HPmax:5,block:false,deco:false,ghost:false,angle:0,behavior:"Animal_Plant_Eating",interval:0,intervalmax:50,change_interval:0,change_intervalmax:20,hunger:10,hungermax:20,state_display:true,count:1});
UnitOrigin.New({team:99,type:"Wolf",x:0,y:0,size:2,color:"#b03734",state:"none",vx:0,vy:0,vmax:0.08,amax:0.04,layer:2,drawtype:"Circle",HP:10,HPmax:10,block:false,deco:false,ghost:false,angle:0,behavior:"Animal_Meat_Eating",interval:0,intervalmax:50,change_interval:0,change_intervalmax:20,hunger:10,hungermax:20,state_display:true,count:1});
UnitOrigin.New({team:99,type:"Tiger",x:0,y:0,size:2,color:"#b07343",state:"none",vx:0,vy:0,vmax:0.07,amax:0.05,layer:2,drawtype:"Circle",HP:10,HPmax:10,block:false,deco:false,ghost:false,angle:0,behavior:"Animal_Meat_Eating",interval:0,intervalmax:50,change_interval:0,change_intervalmax:20,hunger:10,hungermax:20,state_display:true,count:1});

UnitOrigin.New({team:999,type:"Zombie",x:0,y:0,size:1,color:"#003300",state:"none",vx:0,vy:0,vmax:0.05,amax:0.05,layer:2,drawtype:"Circle",HP:20,HPmax:20,block:false,deco:false,ghost:false,angle:0,behavior:"Evil",interval:0,intervalmax:50,change_interval:0,change_intervalmax:10,hunger:20,hungermax:20,state_display:true,count:1});
UnitOrigin.New({team:999,type:"Zombie-Archer",x:0,y:0,size:1,color:"#004400",state:"none",vx:0,vy:0,vmax:0.05,amax:0.015,layer:2,drawtype:"Circle",HP:20,HPmax:20,block:false,deco:false,ghost:false,angle:0,behavior:"Evil",interval:0,intervalmax:50,change_interval:0,change_intervalmax:10,hunger:20,hungermax:20,accurate:10,state_display:true,count:1});
UnitOrigin.New({team:999,type:"Zombie-Rocketer",x:0,y:0,size:1,color:"#005500",state:"none",vx:0,vy:0,vmax:0.05,amax:0.015,layer:2,drawtype:"Circle",HP:40,HPmax:40,block:false,deco:false,ghost:false,angle:0,behavior:"Evil",interval:0,intervalmax:200,change_interval:0,change_intervalmax:10,hunger:20,hungermax:20,accurate:20,state_display:true,count:1});
UnitOrigin.New({team:999,type:"Zombie-Shooter",x:0,y:0,size:1,color:"#006600",state:"none",vx:0,vy:0,vmax:0.05,amax:0.015,layer:2,drawtype:"Circle",HP:20,HPmax:20,block:false,deco:false,ghost:false,angle:0,behavior:"Evil",interval:0,intervalmax:40,change_interval:0,change_intervalmax:10,hunger:20,hungermax:20,accurate:40,state_display:true,count:1});

UnitOrigin.New({team:1,type:"Man",x:0,y:0,size:1,color:"#947e33",state:"none",vx:0,vy:0,vmax:0.06,amax:0.05,layer:2,drawtype:"Circle",HP:10,HPmax:10,block:false,deco:false,ghost:false,angle:0,behavior:"Man",interval:0,intervalmax:100,change_interval:0,change_intervalmax:20,hunger:10,hungermax:20,state_display:true,count:1});
UnitOrigin.New({team:1,type:"Man-Archer",x:0,y:0,size:1,color:"#947e44",state:"none",vx:0,vy:0,vmax:0.05,amax:0.02,layer:2,drawtype:"Circle",HP:10,HPmax:10,block:false,deco:false,ghost:false,angle:0,behavior:"Man",interval:0,intervalmax:100,change_interval:0,change_intervalmax:20,hunger:10,hungermax:20,accurate:10,state_display:true,count:1});
UnitOrigin.New({team:1,type:"Man-Rocketer",x:0,y:0,size:1,color:"#947e55",state:"none",vx:0,vy:0,vmax:0.05,amax:0.02,layer:2,drawtype:"Circle",HP:20,HPmax:20,block:false,deco:false,ghost:false,angle:0,behavior:"Man",interval:0,intervalmax:200,change_interval:0,change_intervalmax:20,hunger:10,hungermax:20,accurate:20,state_display:true,count:1});
UnitOrigin.New({team:1,type:"Man-Shooter",x:0,y:0,size:1,color:"#947e66",state:"none",vx:0,vy:0,vmax:0.05,amax:0.02,layer:2,drawtype:"Circle",HP:10,HPmax:10,block:false,deco:false,ghost:false,angle:0,behavior:"Man",interval:0,intervalmax:80,change_interval:0,change_intervalmax:20,hunger:10,hungermax:20,accurate:40,state_display:true,count:1});

UnitOrigin.New({team:1,type:"Coin-Creater",x:0,y:0,size:2,color:"#ffff00",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:2,drawtype:"Rect",HP:50,HPmax:50,block:true,deco:false,ghost:false,angle:0,behavior:"Coin-Creater",interval:0,intervalmax:1000,change_interval:0,change_intervalmax:20,state_display:true,count:1});

UnitOrigin.New({team:1,type:"Weed-Killer",x:0,y:0,size:0.5,color:"#ccc",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:2,drawtype:"Rect",HP:50,HPmax:50,block:true,deco:false,ghost:false,angle:0,behavior:"Weed-Killer",interval:0,intervalmax:0,change_interval:0,change_intervalmax:10,state_display:true,count:1});

UnitOrigin.New({team:1,type:"Wall",x:0,y:0,size:2,color:"#eee",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:2,drawtype:"Rect",HP:200,HPmax:200,block:true,deco:false,ghost:false,angle:0,behavior:"Wall",interval:0,intervalmax:1000,change_interval:0,change_intervalmax:100,state_display:true,count:1});

UnitOrigin.New({team:1,type:"Turrent",x:0,y:0,size:2,color:"#ccc",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:2,drawtype:"Rect",HP:50,HPmax:50,block:true,deco:false,ghost:false,angle:0,behavior:"Turrent",interval:0,intervalmax:50,change_interval:0,change_intervalmax:20,accurate:10,state_display:true,count:1});

UnitOrigin.New({team:-1,type:"Cloud1",x:0,y:0,size:10,color:"rgba(255,255,255,0.3)",state:"none",vx:0,vy:0,vmax:0.01,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Cloud",interval:0,intervalmax:0,change_interval:0,change_intervalmax:0,count:1});
UnitOrigin.New({team:-1,type:"Cloud2",x:0,y:0,size:10,color:"rgba(255,255,255,0.3)",state:"none",vx:0,vy:0,vmax:0.01,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Cloud",interval:0,intervalmax:0,change_interval:0,change_intervalmax:0,count:1});
UnitOrigin.New({team:-1,type:"Cloud3",x:0,y:0,size:10,color:"rgba(255,255,255,0.3)",state:"none",vx:0,vy:0,vmax:0.01,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Cloud",interval:0,intervalmax:0,change_interval:0,change_intervalmax:0,count:1});

UnitOrigin.New({team:-1,type:"Snow1",x:0,y:0,size:0.4,color:"rgba(255,255,255,0.7)",state:"none",vx:0,vy:0,vmax:0.005,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Snow",interval:0,intervalmax:0,change_interval:0,change_intervalmax:200,count:1});
UnitOrigin.New({team:-1,type:"Snow2",x:0,y:0,size:0.4,color:"rgba(255,255,255,0.7)",state:"none",vx:0,vy:0,vmax:0.005,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Snow",interval:0,intervalmax:0,change_interval:0,change_intervalmax:200,count:1});
UnitOrigin.New({team:-1,type:"Snow3",x:0,y:0,size:0.4,color:"rgba(255,255,255,0.7)",state:"none",vx:0,vy:0,vmax:0.005,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Snow",interval:0,intervalmax:0,change_interval:0,change_intervalmax:200,count:1});
UnitOrigin.New({team:-1,type:"Snow4",x:0,y:0,size:0.4,color:"rgba(255,255,255,0.7)",state:"none",vx:0,vy:0,vmax:0.005,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Snow",interval:0,intervalmax:0,change_interval:0,change_intervalmax:200,count:1});
UnitOrigin.New({team:-1,type:"Snow5",x:0,y:0,size:0.4,color:"rgba(255,255,255,0.7)",state:"none",vx:0,vy:0,vmax:0.005,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Snow",interval:0,intervalmax:0,change_interval:0,change_intervalmax:200,count:1});
UnitOrigin.New({team:-1,type:"Snow6",x:0,y:0,size:0.4,color:"rgba(255,255,255,0.7)",state:"none",vx:0,vy:0,vmax:0.005,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Snow",interval:0,intervalmax:0,change_interval:0,change_intervalmax:200,count:1});
UnitOrigin.New({team:-1,type:"Snow7",x:0,y:0,size:0.4,color:"rgba(255,255,255,0.7)",state:"none",vx:0,vy:0,vmax:0.005,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Snow",interval:0,intervalmax:0,change_interval:0,change_intervalmax:200,count:1});

UnitOrigin.New({team:-1,type:"Raindrop",x:0,y:0,size:0.2,color:"rgba(136,153,238,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Raindrop",interval:0,intervalmax:0,change_interval:0,change_intervalmax:0,count:1});
UnitOrigin.New({team:-1,type:"Waterwave",x:0,y:0,size:0.2,color:"rgba(204,221,255,0.3)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Waterwave",interval:0,intervalmax:0,change_interval:0,change_intervalmax:0,count:1});
UnitOrigin.New({team:-1,type:"Thunder",x:0,y:0,size:0,color:"rgba(255,255,255,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:4,drawtype:"Full",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Thunder",interval:0,intervalmax:0,change_interval:0,change_intervalmax:0,count:1});

UnitOrigin.New({team:-1,type:"Tornado",x:0,y:0,size:5,color:"rgba(255,255,255,0.3)",state:"none",vx:0,vy:0,vmax:0.03,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:true,angle:0,behavior:"Tornado",interval:0,intervalmax:0,change_interval:0,change_intervalmax:0,count:1});
UnitOrigin.New({team:-1,type:"Typhoon",x:0,y:0,size:10,color:"rgba(255,255,255,0.3)",state:"none",vx:0,vy:0,vmax:0.01,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:true,angle:0,behavior:"Typhoon",interval:0,intervalmax:0,change_interval:0,change_intervalmax:0,count:1});
UnitOrigin.New({team:-1,type:"Earthquake1",x:0,y:0,size:5,color:"rgba(0,0,0,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:true,angle:0,behavior:"Earthquake",interval:0,intervalmax:0,change_interval:0,change_intervalmax:10,count:1});
UnitOrigin.New({team:-1,type:"Earthquake2",x:0,y:0,size:5,color:"rgba(0,0,0,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:4,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:true,angle:0,behavior:"Earthquake",interval:0,intervalmax:0,change_interval:0,change_intervalmax:10,count:1});

UnitOrigin.New({team:-1,type:"Arrow",x:0,y:0,size:0.5,color:"#333",state:"none",vx:0,vy:0,vmax:0.15,amax:0,layer:4,drawtype:"Line",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,width:1,behavior:"Bullet",interval:0,intervalmax:80,change_interval:0,change_intervalmax:0,count:1});
UnitOrigin.New({team:-1,type:"Rocket",x:0,y:0,size:1,color:"#660011",state:"none",vx:0,vy:0,vmax:0.1,amax:0,layer:4,drawtype:"Line",HP:5,HPmax:5,block:false,deco:true,ghost:false,angle:0,width:3,behavior:"Bullet",interval:0,intervalmax:200,change_interval:0,change_intervalmax:0,count:1});
UnitOrigin.New({team:-1,type:"Bullet",x:0,y:0,size:0.1,color:"#ee0000",state:"none",vx:0,vy:0,vmax:0.2,amax:0,layer:4,drawtype:"Circle",HP:2,HPmax:2,block:false,deco:true,ghost:false,angle:0,width:1,behavior:"Bullet",interval:0,intervalmax:80,change_interval:0,change_intervalmax:0,count:1});

UnitOrigin.New({team:-1,type:"Body",x:0,y:0,size:1,color:"rgba(0,0,0,0.3)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Body",interval:0,intervalmax:1000,change_interval:0,change_intervalmax:0,count:1});

UnitOrigin.New({team:-1,type:"Blood1",x:0,y:0,size:1,color:"rgba(255,0,0,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Blood",interval:0,intervalmax:500,change_interval:0,change_intervalmax:100,count:1});
UnitOrigin.New({team:-1,type:"Blood2",x:0,y:0,size:1,color:"rgba(255,0,0,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Blood",interval:0,intervalmax:500,change_interval:0,change_intervalmax:100,count:1});
UnitOrigin.New({team:-1,type:"Blood3",x:0,y:0,size:1,color:"rgba(255,0,0,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Blood",interval:0,intervalmax:500,change_interval:0,change_intervalmax:100,count:1});
UnitOrigin.New({team:-1,type:"Blood4",x:0,y:0,size:1,color:"rgba(255,0,0,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Blood",interval:0,intervalmax:500,change_interval:0,change_intervalmax:100,count:1});

UnitOrigin.New({team:-1,type:"Evil-Portal",x:0,y:0,size:3,color:"rgba(100,0,0,0.7)",state:"none",vx:0,vy:0,vmax:0.01,amax:0.001,layer:1,drawtype:"Rect",HP:1,HPmax:1,block:false,deco:false,ghost:false,angle:0,behavior:"Portal",interval:0,intervalmax:1000,change_interval:0,change_intervalmax:1000,count:1});
UnitOrigin.New({team:-1,type:"Human-Portal",x:0,y:0,size:3,color:"rgba(0,0,100,0.7)",state:"none",vx:0,vy:0,vmax:0.01,amax:0.001,layer:1,drawtype:"Rect",HP:1,HPmax:1,block:false,deco:false,ghost:false,angle:0,behavior:"Portal",interval:0,intervalmax:500,change_interval:0,change_intervalmax:500,count:1});
UnitOrigin.New({team:-1,type:"Nature-Portal",x:0,y:0,size:2,color:"rgba(100,200,100,0.7)",state:"none",vx:0,vy:0,vmax:0.01,amax:0.001,layer:1,drawtype:"Rect",HP:1,HPmax:1,block:false,deco:false,ghost:false,angle:0,behavior:"Portal",interval:0,intervalmax:500,change_interval:0,change_intervalmax:500,count:1});

//Item and drops
UnitOrigin.New({team:-1,type:"Food-Meat",x:0,y:0,size:0.8,color:"rgba(226,108,108,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Rect",HP:5,HPmax:5,block:false,deco:true,ghost:false,angle:0,behavior:"Item",interval:0,intervalmax:4000,change_interval:0,change_intervalmax:500,count:1});
UnitOrigin.New({team:-1,type:"Food-Rotten-Meat",x:0,y:0,size:0.5,color:"rgba(50,81,24,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Rect",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Item",interval:0,intervalmax:4000,change_interval:0,change_intervalmax:500,count:1});
UnitOrigin.New({team:-1,type:"Food-Apple",x:0,y:0,size:0.5,color:"rgba(226,108,108,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:2,HPmax:2,block:false,deco:true,ghost:false,angle:0,behavior:"Item",interval:0,intervalmax:3000,change_interval:0,change_intervalmax:500,count:1});
UnitOrigin.New({team:-1,type:"Item-Exp",x:0,y:0,size:1,color:"rgba(122,122,0,0.3)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Item",interval:0,intervalmax:3000,change_interval:0,change_intervalmax:500,count:1});
UnitOrigin.New({team:-1,type:"Item-Money",x:0,y:0,size:0.8,color:"rgba(200,200,0,0.7)",state:"none",vx:0,vy:0,vmax:0,amax:0,layer:1,drawtype:"Circle",HP:1,HPmax:1,block:false,deco:true,ghost:false,angle:0,behavior:"Item",interval:0,intervalmax:3000,change_interval:0,change_intervalmax:500,count:1});

function CreateUnitWithPlace(type,x,y){	
  if(Unit.length>=UnitMax)return {state:-1,msg:"can't create more unit"};
  
  var tresult=UnitOrigin.Find(type);
  if(tresult.state!=1)return tresult;
  
  var tunit=tresult.data;
  
  for(var i=0;i<Unit.length;i++){
    if(!tunit.space && (tunit.deco || tunit.ghost || !tunit.block))break;
    
    if(Unit[i].deco || Unit[i].ghost)continue;
    
    if(Unit[i].type!=type && (Unit[i].layer<tunit.layer || Unit[i].state=="dead" || Unit[i].HP<=0 || !Unit[i].block))continue;
    
    if(Math.abs(Unit[i].x-x)<(Unit[i].size+tunit.size)/2 && Math.abs(Unit[i].y-y)<(Unit[i].size+tunit.size)/2)return {state:-1,msg:"can't create unit of no space"};
  }
  
  Unit.push(tunit);
  Unit[Unit.length-1].x=x;
  Unit[Unit.length-1].y=y;
  
  //random change interval
  Unit[Unit.length-1].change_interval=Unit[Unit.length-1].change_intervalmax*Math.random();
  
  return{state:1,msg:"success create unit"};
}

function CreateUnitBullet(type,x,y,angle,size,team){
  
  if(Unit.length>=UnitMax)return {state:-1,msg:"can't create more unit"};
  
  var tresult=UnitOrigin.Find(type);
  if(tresult.state!=1)return tresult;
  
  var tunit=tresult.data;
  
  for(var i=0;i<Unit.length;i++){
    if(tunit.deco || tunit.ghost)break;
    
    if(Unit[i].deco || Unit[i].ghost)continue;
    
    if(Unit[i].type!=type && (Unit[i].layer<tunit.layer || Unit[i].state=="dead" || Unit[i].HP<=0 || !Unit[i].block))continue;
    
    if(Math.abs(Unit[i].x-x)<Unit[i].size*size && Math.abs(Unit[i].y-y)<Unit[i].size*size)return {state:-1,msg:"can't create unit of no space"};
  }
  
  Unit.push(tunit);
  Unit[Unit.length-1].x=x;
  Unit[Unit.length-1].y=y;
  Unit[Unit.length-1].vx=Math.cos(angle)*tunit.vmax;
  Unit[Unit.length-1].vy=Math.sin(angle)*tunit.vmax;
  Unit[Unit.length-1].angle=angle;
  Unit[Unit.length-1].size=Unit[Unit.length-1].size*size;
  Unit[Unit.length-1].team=team;
  Unit[Unit.length-1].HP=Unit[Unit.length-1].HP*size;
  
  return{state:1,msg:"success create unit"};
}

function CreateBlood(x,y,size){
	if(!Player.setting.find("Blood"))return {state:-1,msg:"setting not allow blood"};
	
	var trandom=Math.floor(Math.random()*4)+1;
	var tdx=(Math.random()-0.5)*size;
	var tdy=(Math.random()-0.5)*size;
	CreateUnitWithPlace("Blood"+trandom,x+tdx,y+tdy);
	
	Unit[Unit.length-1].size*=(Math.random()*0.5+0.8);
}

//drop list
var UnitDropOrigin={data:[]};
UnitDropOrigin.New=function(obj){
  UnitDropOrigin.data.push(obj);
}
UnitDropOrigin.Find=function(type){
  for(var i=0;i<UnitDropOrigin.data.length;i++){
    if(UnitDropOrigin.data[i].type==type){
      return {state:1,msg:"success find unit_drop_origin",data:DeepCopy(UnitDropOrigin.data[i])};
    }
  }
  return {state:-1,msg:"can't find unit_drop_origin",data:{}};
}
UnitDropOrigin.New({type:"Sheep",item:["Food-Meat","Item-Exp"],count:[2,2],rate:[0.3,0.5],min:[1,0]});
UnitDropOrigin.New({type:"Cow",item:["Food-Meat","Item-Exp"],count:[3,2],rate:[0.3,0.5],min:[1,0]});
UnitDropOrigin.New({type:"Wolf",item:["Food-Meat","Item-Exp"],count:[2,2],rate:[0.3,0.5],min:[1,0]});
UnitDropOrigin.New({type:"Tiger",item:["Food-Meat","Item-Exp"],count:[4,2],rate:[0.3,0.5],min:[1,0]});
UnitDropOrigin.New({type:"Zombie",item:["Food-Rotten-Meat","Item-Exp","Item-Money"],count:[2,2,2],rate:[0.3,0.5,0.3],min:[0,1,0]});
UnitDropOrigin.New({type:"Zombie-Archer",item:["Food-Rotten-Meat","Item-Exp","Item-Money"],count:[2,3,3],rate:[0.3,0.5,0.3],min:[0,1,0]});
UnitDropOrigin.New({type:"Zombie-Rocketer",item:["Food-Rotten-Meat","Item-Exp","Item-Money"],count:[2,4,4],rate:[0.3,0.5,0.3],min:[0,1,0]});
UnitDropOrigin.New({type:"Zombie-Shooter",item:["Food-Rotten-Meat","Item-Exp","Item-Money"],count:[2,4,6],rate:[0.3,0.5,0.3],min:[0,1,0]});
UnitDropOrigin.New({type:"Tree",item:["Food-Apple"],count:[4],rate:[0.6],min:[1]});
UnitDropOrigin.New({type:"Body",item:["Food-Rotten-Meat"],count:[2],rate:[0.1],min:[0]});
UnitDropOrigin.New({type:"Food-Meat",item:["Food-Rotten-Meat"],count:[1],rate:[0.5],min:[0]});

//all unit behavior copy from unit change origin
var UnitChangeOrigin={data:[]};

UnitChangeOrigin.Helper={};

UnitChangeOrigin.New=function(obj){
  UnitChangeOrigin.data.push(obj);
}
UnitChangeOrigin.Find=function(type){
  for(var i=0;i<UnitChangeOrigin.data.length;i++){
    if(UnitChangeOrigin.data[i].type==type){
      return {state:1,msg:"success find unit_change_origin",data:DeepCopy(UnitChangeOrigin.data[i])};
    }
  }
  return {state:-1,msg:"can't find unit_change_origin",data:{}};
}

UnitChangeOrigin.New({type:"Item",run:function(obj){
	if(obj.interval>=obj.intervalmax)obj.HP=0;
}})

UnitChangeOrigin.New({type:"Plant",run:function(obj){
  switch (obj.state){
        case "seed":
          if(Math.random()>0.99){
            obj.state="grow";
            obj.size*=2;
          }
        break;
        case "grow":
          if(Math.random()>0.99){
            obj.state="produce";
            obj.size*=1.2;
          }
        break;
        case "produce":
          if(Math.random()>(1-Math.pow(0.1,obj.size))){
            var result=CreateUnitWithPlace(obj.type,obj.x+(Math.random()-0.5)*obj.size*3,obj.y+(Math.random()-0.5)*obj.size*3);
            if(result.state==1)obj.state="produced";        
          }		  
        break;
        case "produced":{
		  //for grassflower
		  if(World.season=="Spring"){
			  switch(obj.type){
				case "Grass":
					if(Math.random()>0.99){
						obj.type="GrassFlower";
						obj.state="flower";
						return;
					}
					break;
				default:
			  }
		  }
          if(Math.random()>0.99){
            obj.state="produce";
          }
        }
		case "flower":
			switch(obj.type){
				case "GrassFlower":
					if(Math.random()>0.99){
						obj.type="Grass";
						obj.state="produced";
						return;
					}
				break;
			}
		break;
        default:
        break;
      }
}})

UnitChangeOrigin.New({type:"Animal_Plant_Eating",run:function(obj){  
  //afraid of meat eating animal
  for(var ti=0;ti<Unit.length;ti++){
    if(Unit[ti].behavior=="Animal_Meat_Eating" && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*2)){
      
      obj.vx-=obj.amax*(Unit[ti].x-obj.x);
      obj.vy-=obj.amax*(Unit[ti].y-obj.y);
      
      return;
    }
  }
  
  if(obj.hunger<obj.hungermax*0.95){
    //eat grass
    for(var ti=0;ti<Unit.length;ti++){
      if(obj.interval<obj.intervalmax)break;
      if(Unit[ti].type=="Grass" && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)/2)){
        Unit[ti].HP--;
        obj.hunger++;
        obj.interval=0;
        break;
      }
    }
  }
  
  if(obj.hunger<obj.hungermax*0.8){
    //find the closest grass to eat
    var tindex=-1;
    var tdistance=100;
    for(var ti=0;ti<Unit.length;ti++){
      if(Unit[ti].type=="Grass" && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*3)){

        var cdistacne=ReturnDistance2(Unit[ti].x,Unit[ti].y,obj.x,obj.y);
        if(cdistacne<tdistance){
          tdistance=cdistacne;
          tindex=ti;
        }
      }
    }
    if(tindex>=0){
      obj.vx*=0.9;
      obj.vy*=0.9;
      obj.vx+=obj.amax*(Unit[tindex].x-obj.x);
      obj.vy+=obj.amax*(Unit[tindex].y-obj.y);
    }else{
      //random move
      obj.vx+=obj.amax*(Math.random()-0.5)*2;
      obj.vy+=obj.amax*(Math.random()-0.5)*2;
    }
    return;
  }
  
  //attract by same type
  for(var ti=0;ti<Unit.length;ti++){
    if(Unit[ti].type==obj.type && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*4) && !TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size))){
      
      obj.vx+=obj.amax*(Unit[ti].x-obj.x);
      obj.vy+=obj.amax*(Unit[ti].y-obj.y);
      
      return;
    }
  }
  
  //random move
  obj.vx+=obj.amax*(Math.random()-0.5)*2;
  obj.vy+=obj.amax*(Math.random()-0.5)*2;
  
    
}})

UnitChangeOrigin.New({type:"Animal_Meat_Eating",run:function(obj){
  
  if(obj.hunger<obj.hungermax*0.95){
    //atk plant eating animal or man
    for(var ti=0;ti<Unit.length;ti++){
      if(obj.interval<obj.intervalmax)break;
      if(((Unit[ti].team>=0 && Unit[ti].team<99) || Unit[ti].type.search("Meat")!=-1) && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)/2)){
        Unit[ti].HP-=1/Unit[ti].count;     
        obj.hunger++;
        obj.interval=0;
		
		CreateBlood(obj.x,obj.y,obj.size);
        break;
      }
    }
  }
  
  //find plant eating animal or man or meat
  if(obj.hunger<obj.hungermax*0.8){
    for(var ti=0;ti<Unit.length;ti++){
      if(((Unit[ti].team>=0 && Unit[ti].team<99) || Unit[ti].type.search("Meat")!=-1) && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*3)){
        obj.vx+=obj.amax*(Unit[ti].x-obj.x);
        obj.vy+=obj.amax*(Unit[ti].y-obj.y);
		return;
      }
    }
  }  
  
    //random move
    obj.vx+=obj.amax*(Math.random()-0.5)*2;
    obj.vy+=obj.amax*(Math.random()-0.5)*2;
  
}})

UnitChangeOrigin.New({type:"Evil",run:function(obj){
  
  switch(obj.type){
    case "Zombie-Archer":
      if(obj.interval<obj.intervalmax)break;
      //hunt none evil
      for(var ti=0;ti<Unit.length;ti++){
    if((Unit[ti].team!=-1 && Unit[ti].team<obj.team) && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*3)){
      var tx=obj.x;
      var ty=obj.y;
      var tvx,tvy,tangle,tsize;
      
      tsize=1;
      
      tvx=Unit[ti].x-obj.x;
      tvy=Unit[ti].y-obj.y;
      
      tangle=CalculateAngle(tvx,tvy).data+(Math.random()-0.5)*Math.PI/(obj.accurate+1);
	  
      CreateUnitBullet("Arrow",obj.x,obj.y,tangle,tsize,obj.team);
      
      obj.interval=obj.intervalmax*(1-Math.pow(0.95,Player.level/2));
      return;
    }
  }
    break;
    case "Zombie-Rocketer":
      if(obj.interval<obj.intervalmax)break;
      //hunt animal
      for(var ti=0;ti<Unit.length;ti++){
    if((Unit[ti].team!=-1 && Unit[ti].team<obj.team) && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*4)){
      var tx=obj.x;
      var ty=obj.y;
      var tvx,tvy,tangle,tsize;
      
      tsize=1;
      
      tvx=Unit[ti].x-obj.x;
      tvy=Unit[ti].y-obj.y;
      
      tangle=CalculateAngle(tvx,tvy).data+(Math.random()-0.5)*Math.PI/(obj.accurate+1);
      
      CreateUnitBullet("Rocket",obj.x,obj.y,tangle,tsize,obj.team);
      
      obj.interval=obj.intervalmax*(1-Math.pow(0.95,Player.level/2));
      return;
    }
  }
    break;
	case "Zombie-Shooter":
      if(obj.interval<obj.intervalmax)break;
      //hunt animal
      for(var ti=0;ti<Unit.length;ti++){
    if((Unit[ti].team!=-1 && Unit[ti].team<obj.team) && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*4)){
      var tx=obj.x;
      var ty=obj.y;
      var tvx,tvy,tangle,tsize;
      
      tsize=1;
      
      tvx=Unit[ti].x-obj.x;
      tvy=Unit[ti].y-obj.y;
      
	  //shot based on half player level
		//for(var tmultiply=0;tmultiply<1+Player.level/2;tmultiply++){
			tangle=CalculateAngle(tvx,tvy).data+(Math.random()-0.5)*Math.PI/(obj.accurate+1);
			CreateUnitBullet("Bullet",obj.x,obj.y,tangle,tsize,obj.team);
		//}
      
      obj.interval=obj.intervalmax*(1-Math.pow(0.95,Player.level/2));
      return;
    }
  }
    break;
    default:
  }
  
  //eat plant eating animal or man
  for(var ti=0;ti<Unit.length;ti++){
    if(obj.interval<obj.intervalmax)break;
    if(Unit[ti].behavior!="Evil" && Unit[ti].hungermax && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)/2)){
      Unit[ti].HP--;      
      obj.hunger++;
      obj.interval=0;
	  
	  CreateBlood(obj.x,obj.y,obj.size);
      break;
    }
  }
  
  //find plant eating animal or man
  for(var ti=0;ti<Unit.length;ti++){
    if(Unit[ti].behavior!="Evil" && Unit[ti].hungermax && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*4)){
      obj.vx+=obj.amax*(Unit[ti].x-obj.x);
      obj.vy+=obj.amax*(Unit[ti].y-obj.y);
      return;
    }
  }

	//random move
	obj.vx+=obj.amax*(Math.random()-0.5)*2;
	obj.vy+=obj.amax*(Math.random()-0.5)*2;
  
}})

UnitChangeOrigin.New({type:"Man",run:function(obj){
	
  //cut tree
  for(var ti=0;ti<Unit.length;ti++){
    if(Unit[ti].type=="Tree" && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)/2)){
      Unit[ti].HP--;
      break;
    }
  }
  
  //afraid of meat eating animal
  for(var ti=0;ti<Unit.length;ti++){
    if(Unit[ti].team>=99 && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*2)){
      
      obj.vx-=obj.amax*(Unit[ti].x-obj.x);
      obj.vy-=obj.amax*(Unit[ti].y-obj.y);
      
      break;
    }
  }
  
  switch(obj.type){
    case "Man-Archer":
	if(obj.interval<obj.intervalmax)break;
	//hunt animal
	for(var ti=0;ti<Unit.length;ti++){
		if(Unit[ti].team>=99 && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*3)){
			var tx=obj.x;
			var ty=obj.y;
			var tvx,tvy,tangle,tsize;

			tsize=1;

			tvx=Unit[ti].x-obj.x;
			tvy=Unit[ti].y-obj.y;

			tangle=CalculateAngle(tvx,tvy).data+(Math.random()-0.5)*Math.PI/(obj.accurate+1);

			CreateUnitBullet("Arrow",obj.x,obj.y,tangle,tsize,obj.team);

			obj.interval=obj.interval=obj.intervalmax*(1-Math.pow(0.95,Player.level/2));;
			break;
		}
	}
    break;
    case "Man-Rocketer":
      if(obj.interval<obj.intervalmax)break;
      //hunt animal
      for(var ti=0;ti<Unit.length;ti++){
		if(Unit[ti].team>=99 && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*4)){
			var tx=obj.x;
			var ty=obj.y;
			var tvx,tvy,tangle,tsize;

			tsize=1;

			tvx=Unit[ti].x-obj.x;
			tvy=Unit[ti].y-obj.y;

			tangle=CalculateAngle(tvx,tvy).data+(Math.random()-0.5)*Math.PI/(obj.accurate+1);

			CreateUnitBullet("Rocket",obj.x,obj.y,tangle,tsize,obj.team);

			obj.interval=obj.interval=obj.intervalmax*(1-Math.pow(0.95,Player.level/2));;
			break;
		}
	  }
      break;
	case "Man-Shooter":
      if(obj.interval<obj.intervalmax)break;
      //hunt animal
      for(var ti=0;ti<Unit.length;ti++){
		if(Unit[ti].team>=99 && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*4)){
			var tx=obj.x;
			var ty=obj.y;
			var tvx,tvy,tangle,tsize;

			tsize=1;

			tvx=Unit[ti].x-obj.x;
			tvy=Unit[ti].y-obj.y;
		  
			tangle=CalculateAngle(tvx,tvy).data+(Math.random()-0.5)*Math.PI/(obj.accurate+1);
			CreateUnitBullet("Bullet",obj.x,obj.y,tangle,tsize,obj.team);
		  
			obj.interval=obj.interval=obj.intervalmax*(1-Math.pow(0.95,Player.level/2));;
			break;
		}
	  }
      break;
    default:
  }
  
  if(obj.hunger<obj.hungermax*0.95){
    //eat food
	for(var ti=0;ti<Unit.length;ti++){
		if(obj.interval<obj.intervalmax)break;
		if(Unit[ti].type.search("Food")!=-1 && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)/2)){
			Unit[ti].HP-=1/Unit[ti].count;      
			obj.hunger++;
			obj.interval=0;
			break;
		}
	}
	//find food
	for(var ti=0;ti<Unit.length;ti++){
	  if(Unit[ti].type.search("Food")!=-1 && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*4)){
		obj.vx+=obj.amax*(Unit[ti].x-obj.x);
		obj.vy+=obj.amax*(Unit[ti].y-obj.y);
		return;
	  }
	}
  }
  
  //random move
  obj.vx+=obj.amax*(Math.random()-0.5)*2;
  obj.vy+=obj.amax*(Math.random()-0.5)*2;
}})

UnitChangeOrigin.New({type:"Coin-Creater",run:function(obj){
	if(obj.interval<obj.intervalmax)return;
	CreateUnitWithPlace("Item-Money",obj.x+(Math.random()-0.5)*2*obj.size,obj.y+(Math.random()-0.5)*2*obj.size);
	obj.interval=0;
}})

UnitChangeOrigin.New({type:"Weed-Killer",run:function(obj){
	if(obj.interval<obj.intervalmax)return;
	obj.HP=0;
	for(var i=0;i<Unit.length;i++){
		if(Unit[i].behavior!="Plant")continue;
		if(TestClose(obj.x,obj.y,Unit[i].x,Unit[i].y,(obj.size)*5)){
			Unit[i].HP=0;
		}
	}
}})

UnitChangeOrigin.New({type:"Wall",run:function(obj){
	if(obj.interval<obj.intervalmax)return;
	obj.HP++;
	if(obj.HP>obj.HPmax)obj.HP=obj.HPmax;
	obj.interval=0;
}})

UnitChangeOrigin.New({type:"Turrent",run:function(obj){
	if(obj.interval<obj.intervalmax)return;
	
	//hit evil nearest
	var tnearindex=-1;
	var tneard=100;
	for(var ti=0;ti<Unit.length;ti++){
		if(Unit[ti].team>=99 && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*5) && Unit[ti].behavior!="Bullet"){
			var thisd=ReturnDistance2(obj.x,obj.y,Unit[ti].x,Unit[ti].y);
			if(tneard>thisd){
				tnearindex=ti;
				tneard=thisd;
			}
		}
	}
	
	if(tnearindex>=0){
		var tx=obj.x;
		var ty=obj.y;
		var tvx,tvy,tangle,tsize;

		tsize=1;

		tvx=Unit[tnearindex].x-obj.x;
		tvy=Unit[tnearindex].y-obj.y;
		
		tangle=CalculateAngle(tvx,tvy).data+(Math.random()-0.5)*Math.PI/(obj.accurate+1);
		CreateUnitBullet("Bullet",obj.x,obj.y,tangle,tsize,obj.team);

		obj.interval=obj.intervalmax*(1-Math.pow(0.95,Player.level/2));;
	}

}})

UnitChangeOrigin.New({type:"Cloud",run:function(obj){
  obj.HP-=0.0005;
}})

UnitChangeOrigin.New({type:"Snow",run:function(obj){
  obj.HP-=0.3;
  if(Math.random()>0.5)obj.vx=-obj.vx*(Math.random()*0.2+0.9);  
}})

UnitChangeOrigin.New({type:"Raindrop",run:function(obj){
  obj.HP-=0.02;
  if(obj.HP<=0){
    CreateUnitWithPlace("Waterwave",obj.x,obj.y);
  }
}})

UnitChangeOrigin.New({type:"Waterwave",run:function(obj){
  obj.size*=1.05;
  obj.HP-=0.02;
}})

UnitChangeOrigin.New({type:"Thunder",run:function(obj){
  obj.HP-=0.1;
  if(Math.random()>0.99)CreateUnitWithPlace("Thunder",obj.x,obj.y);
}})

UnitChangeOrigin.New({type:"Tornado",run:function(obj){
  obj.HP-=0.002;
  for(var i=0;i<Unit.length;i++){
	if(!TestClose(obj.x,obj.y,Unit[i].x,Unit[i].y,(Unit[i].size+obj.size)*2))continue;
	if(Unit[i].ghost || Unit[i].block)continue;
	if(Unit[i].behavior=="Portal")continue;
	
	//attract and damage close unit
	var td=ReturnDistance2(obj.x,obj.y,Unit[i].x,Unit[i].y);
	td/=10;
	if(td<1)td=1;
	var tattract=1/(td*20);
	Unit[i].x+=(obj.x-Unit[i].x)*tattract;
	Unit[i].y+=(obj.y-Unit[i].y)*tattract;
	
	Unit[i].HP-=0.01;
  }
}})

UnitChangeOrigin.New({type:"Typhoon",run:function(obj){
  obj.HP-=0.001;
  for(var i=0;i<Unit.length;i++){
	if(!TestClose(obj.x,obj.y,Unit[i].x,Unit[i].y,(Unit[i].size+obj.size)*2))continue;
	if(Unit[i].ghost || Unit[i].block)continue;
	if(Unit[i].behavior=="Portal")continue;
	
	//blow away close unit
	var td=ReturnDistance2(obj.x,obj.y,Unit[i].x,Unit[i].y);
	td/=10;
	if(td<1)td=1;
	var tattract=1/(td*20);
	Unit[i].x-=(obj.x-Unit[i].x)*tattract;
	Unit[i].y-=(obj.y-Unit[i].y)*tattract;
  }
}})

UnitChangeOrigin.New({type:"Earthquake",run:function(obj){
  obj.HP-=Math.random()*0.1;
  for(var i=0;i<Unit.length;i++){
	if(!TestClose(obj.x,obj.y,Unit[i].x,Unit[i].y,(Unit[i].size+obj.size)*2))continue;
	if(Unit[i].ghost || Unit[i].layer>=4)continue;
	if(Unit[i].behavior=="Portal")continue;
  
	//random move close unit
	Unit[i].x+=Math.random()-0.5;
	Unit[i].y+=Math.random()-0.5;
	
	//damage block item
	if(Unit[i].block)Unit[i].HP-=0.5;
  }
}})

UnitChangeOrigin.New({type:"Bullet",run:function(obj){

	for(var ti=0;ti<Unit.length;ti++){
	  if((Unit[ti].team!=-1 && Unit[ti].team!=obj.team && Unit[ti].behavior!="Bullet") && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)/2)){
		if(Unit[ti].vmax>0){
			//knock back by obj.HP
			Unit[ti].x+=obj.vx*obj.HP/10;
			Unit[ti].y+=obj.vy*obj.HP/10;
			
			if(Unit[ti].type=="Player" || Unit[ti].behavior=="Evil" || Unit[ti].behavior=="Man" || Unit[ti].behavior.search("Animal")!=-1){
				CreateBlood(obj.x,obj.y,obj.size);
			}
		}		
	  
		Unit[ti].HP-=obj.HP;
		obj.HP=0;
		return;
	  }
	}
	
  if(obj.interval>=obj.intervalmax)obj.HP=0;  
}})

UnitChangeOrigin.New({type:"Body",run:function(obj){
  obj.size=(1-obj.interval/obj.intervalmax);
  if(obj.interval>=obj.intervalmax)obj.HP=0;
}})

UnitChangeOrigin.New({type:"Blood",run:function(obj){
  if(obj.interval>=obj.intervalmax)obj.HP=0;
}})

UnitChangeOrigin.New({type:"Portal",run:function(obj){
	
	//random move
	obj.vx+=obj.amax*(Math.random()-0.5)*2;
	obj.vy+=obj.amax*(Math.random()-0.5)*2;
	
	if(obj.interval<obj.intervalmax){
		return;
	}
	
	var tobj={};
	function Do_Times(times,runobj){
		for(var i=0;i<times;i++){
			runobj.run();
		}
	}

	function NewUnitPlace(type,count){
		tobj.run=function(){
			CreateUnitWithPlace(type,obj.x,obj.y);
		}; 
		Do_Times(count,tobj);
	}
	
	function RandomOneUnit(typelist,number){
		var tnumber=Math.floor(number);
		
		if(!typelist.length){
			NewUnitPlace(typelist,tnumber);
			return;
		}
		
		var tindex=Math.floor(Math.random()*typelist.length);
		NewUnitPlace(typelist[tindex],tnumber);
		return;		
	}
	
	switch(obj.type){
		case "Human-Portal":
			var tnumber=Math.random()*(2)+1;
			RandomOneUnit(["Man","Man-Archer","Man-Rocketer","Man-Shooter"],tnumber);
			obj.interval=0;
		break;
		case "Evil-Portal":
			var tnumber=Math.random()*(2)+1;
			RandomOneUnit(["Zombie","Zombie-Archer","Zombie-Rocketer","Zombie-Shooter"],tnumber);
			obj.interval=0;
		break;
		case "Nature-Portal":
			var tnumber=Math.random()*(4)+1;
			RandomOneUnit(["Grass","Tree","Sheep","Cow","Wolf","Tiger"],tnumber);
			obj.interval=0;
		break;
		default:
		return;
	}
	
}})

UnitChangeOrigin.New({type:"Player",run:function(obj){

	if(obj.interval<obj.intervalmax)return;
	
	if(obj.HP>obj.HPmax)obj.HP=obj.HPmax;
	
	//get items
	for(var ti=0;ti<Unit.length;ti++){
		if(Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)/2)){
			switch(Unit[ti].type){
				case "Item-Exp":
					Unit[ti].HP=0;
					Player.exp_change(Unit[ti].count);
					
					//playerskill
					var tlevel=Player.skill.find("expex");
					for(var ci=0;ci<Unit[ti].count;ci++){
						if(Math.random()<tlevel/10){
							Player.exp_change(Math.floor(tlevel*Math.random()));
						}
					}
				break;
				case "Item-Money":
					Unit[ti].HP=0;
					Player.money_change(Unit[ti].count);
					
					//playerskill
					var tlevel=Player.skill.find("moneyex");
					for(var ci=0;ci<Unit[ti].count;ci++){
						if(Math.random()<tlevel/10){
							Player.money_change(Math.floor(tlevel*Math.random()));
						}
					}
				break;
				default:
				continue;
			}
		}
	}
	
	//cut tree
  for(var ti=0;ti<Unit.length;ti++){
    if(Unit[ti].type=="Tree" && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)/2)){
      Unit[ti].HP--;
      break;
    }
  }
	
    //eat food
	for(var ti=0;ti<Unit.length;ti++){
		if(obj.interval<obj.intervalmax)break;
		if(Unit[ti].type.search("Food")!=-1 && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)/2)){
			Unit[ti].HP-=1/Unit[ti].count;
			obj.hunger++;
			obj.interval=0;
			break;
		}
	}
	
	//hit evil nearest
	var tnearindex=-1;
	var tneard=1000;
	for(var ti=0;ti<Unit.length;ti++){
		if(Unit[ti].team>=99 && Unit[ti].HP>0 && TestClose(obj.x,obj.y,Unit[ti].x,Unit[ti].y,(Unit[ti].size+obj.size)*5) && Unit[ti].behavior!="Bullet"){
			var thisd=ReturnDistance2(obj.x,obj.y,Unit[ti].x,Unit[ti].y);
			if(tneard>thisd){
				tnearindex=ti;
				tneard=thisd;
			}
		}
	}
	
	if(tnearindex>=0){
		var tx=obj.x;
		var ty=obj.y;
		var tvx,tvy,tangle,tsize;

		tsize=1;

		tvx=Unit[tnearindex].x-obj.x;
		tvy=Unit[tnearindex].y-obj.y;
		
		//shot based on player level
		for(var tmultiply=0;tmultiply<=10-Math.pow(0.98,Player.level)*10;tmultiply++){
			if(tmultiply!=0 && Math.random()>1-Math.pow(0.98,Player.level))continue;
			tangle=CalculateAngle(tvx,tvy).data+(Math.random()-0.5)*Math.PI/(obj.accurate+1);
			CreateUnitBullet("Bullet",obj.x,obj.y,tangle,tsize,obj.team);
		}

		obj.interval=0;
	}
}})

function First_In(){
	Dead_Msg(false);
	Player.exp_reset();
	
	Unit=[];
	BlockUnit.data=[];
	
	CreateUnitWithPlace("Player",0,0);
	
	First_In_Block(0,0);
  
    EndFlag=false;
}
First_In();

function First_In_Block(x,y){
  var tobj={};
  function Do_Times(times,runobj){
    for(var i=0;i<times;i++){
      runobj.run();
    }
  }
  
  function NewRandomPlace(type,count,chance){
	if(Math.random()>chance)return;
    tobj.run=function(){
      CreateUnitWithPlace(type,(Math.random()-0.5+x)*BlockSize,(Math.random()-0.5+y)*BlockSize);
    }; 
    Do_Times(count,tobj);
  }
  
  NewRandomPlace("Grass",3,0.2);
  NewRandomPlace("Tree",1,0.2);
  NewRandomPlace("Sheep",3,0.06);
  NewRandomPlace("Cow",3,0.06);
  NewRandomPlace("Wolf",3,0.04);
  NewRandomPlace("Tiger",3,0.04);
  
  NewRandomPlace("Evil-Portal",1,0.02);
  NewRandomPlace("Human-Portal",1,0.02);
  NewRandomPlace("Nature-Portal",1,0.02);
}

//FPS
/*------------------------------------------------------
now main lag caused by unit change
using FPS_low_rate to control the unit change interval
------------------------------------------------------*/
var FPS_last_time=Date.now();
var FPS_low_rate=1;
function Get_FPS(){
	var nowtime=Date.now();
	var tresult=(1/(nowtime-FPS_last_time)*1000).toFixed(1);
	FPS_last_time=nowtime;
	if(tresult>=40){
		FPS_low_rate=1;
	}else if(tresult>=30){
		FPS_low_rate=2;
	}else if(tresult>=20){
		FPS_low_rate=3;
	}else{
		FPS_low_rate=10;
	}
	return tresult;
}

var PauseFlag=false;
var EndFlag=false;
var InfoMode="none";

//RunTime
var RunTime={};
RunTime.list=[];
RunTime.set=function(msg){RunTime.list.push({time:Date.now(),msg:msg});}
RunTime.firstset=function(){RunTime.list=[];RunTime.set("First");}
RunTime.log=function(){
	var str="RunTime:";
	for(var i=0;i<RunTime.list.length-1;i++){
		str+=RunTime.list[i+1].msg+":"+(RunTime.list[i+1].time-RunTime.list[i].time)+"; ";
	}
	console.log(str);
}

//refresh events
function Draw_Refresh(){
  if(PauseFlag){
	requestAnimationFrame(Draw_Refresh);
	return;
  }

  if(EndFlag){
	requestAnimationFrame(Draw_Refresh);
	return;
  }
		RunTime.firstset();
  ctx.canvas.width=ctx.canvas.width;
  
  //find player
  var tPlayerx,tPlayery,tPlayerFlag;
  tPlayerFlag=false;
  var tPlayerindex=Find_Player_Index();
  if(tPlayerindex>=0){
	tPlayerFlag=true;
	tPlayerx=Unit[tPlayerindex].x;
	tPlayery=Unit[tPlayerindex].y;
  }else{
	Dead_Msg(true);
	EndFlag=true;
	requestAnimationFrame(Draw_Refresh);
	return;
  }
  
  //Season
  World.season_change();
  //season effect(main effect here,other effect search season to find)
  switch(World.season){
	case "Spring":
		for(var i=0;i<Unit.length;i++){
			if(Unit[i].behavior=="Plant")Unit[i].interval++;
		}		
		if(Math.random()>0.9994){
			CreateUnitWithPlace("Grass",(Math.random()-0.5)*Sight+tPlayerx,(Math.random()-0.5)*Sight+tPlayery);
		}
	break;
	case "Summer":
		
	break;
	case "Autumn":
	
	break;
	case "Winter":
		for(var i=0;i<Unit.length;i++){
			if(Unit[i].behavior=="Plant")Unit[i].interval-=0.5;
		}
	break;
  }
  
  //Weather
  World.weather_change();
  switch(World.weather){
	case "Rainy":
		//normal rain
		for(var i=0;i<Math.random()*2 && Math.random()>BlockSize/Sight;i++){
		  CreateUnitWithPlace("Raindrop",(Math.random()-0.5)*Sight+tPlayerx,(Math.random()-0.5)*Sight+tPlayery);
		}
		//thunder
		if(Math.random()>0.995){
		  CreateUnitWithPlace("Thunder",tPlayerx,tPlayery);
		}
	break;
	case "Cloudy":
		//create cloud
		if(Math.random()>0.995){
			for(var i=0;i<Math.random()*2 && Math.random()>BlockSize/Sight;i++){
			  CreateUnitWithPlace("Cloud"+Math.floor(1+Math.random()*3),(Math.random()-0.5)*Sight+tPlayerx,(Math.random()-0.5)*Sight+tPlayery);
			  Unit[Unit.length-1].vx=Math.random()*Unit[Unit.length-1].vmax;
			  Unit[Unit.length-1].size*=(Math.random()*0.95+0.05);
			}
		}
	break;
	case "Snowy":
		//create cloud
		for(var i=0;i<Math.random()*2 && Math.random()>BlockSize/Sight*3;i++){
		  CreateUnitWithPlace("Snow"+Math.floor(1+Math.random()*7),(Math.random()-0.5)*Sight+tPlayerx,(Math.random()-0.5)*Sight+tPlayery);
		  Unit[Unit.length-1].vy=(Math.random()*0.6+0.4)*Unit[Unit.length-1].vmax;
		  Unit[Unit.length-1].vx=(Math.random()-0.5)*Unit[Unit.length-1].vmax;
		  Unit[Unit.length-1].size*=(Math.random()*0.5+0.5);
		}
	break;
	case "Sunny":
	
	break;
	default:
  }
  
  //Diaster
  World.diaster_change();
  if(Math.random()>0.995 && World.diaster!=""){
	  switch(World.diaster){
		case "Tornado":
			CreateUnitWithPlace("Tornado",(Math.random()-0.5)*Sight+tPlayerx,(Math.random()-0.5)*Sight+tPlayery);
			Unit[Unit.length-1].vx=Unit[Unit.length-1].vmax*(Math.random()-0.5)*2;
			Unit[Unit.length-1].vy=Unit[Unit.length-1].vmax*(Math.random()-0.5)*2;
		break;
		case "Typhoon":
			CreateUnitWithPlace("Typhoon",(Math.random()-0.5)*Sight+tPlayerx,(Math.random()-0.5)*Sight+tPlayery);
			Unit[Unit.length-1].vx=Unit[Unit.length-1].vmax*(Math.random()-0.5)*2;
			Unit[Unit.length-1].vy=Unit[Unit.length-1].vmax*(Math.random()-0.5)*2;
		break;
		case "Earthquake":
			for(var i=0;i<Math.random()*4;i++){
				CreateUnitWithPlace("Earthquake"+Math.floor(1+Math.random()*2),(Math.random()-0.5)*Sight+tPlayerx,(Math.random()-0.5)*Sight+tPlayery);
			}
		break;
	  }
  }

		RunTime.set("World Change");
  
  for(var i=0;i<Unit.length;i++){
    //Clean dead or HP<0
    if(Unit[i].state=="dead" || Unit[i].HP<=0){
		
	  //drops
	  var tdrop_result=UnitDropOrigin.Find(Unit[i].type);
	  if(tdrop_result.state==1){
		var tdrop=tdrop_result.data;
		//calculate drop count and drop near the body
		for(var di=0;di<tdrop.item.length;di++){
			var titem=tdrop.item[di];
			var tcount=0;
			
			//calculate every drops
				//playerskill
				var tlevel=Player.skill.find("loot");
			for(var dj=0;dj<tdrop.count[di];dj++){
				if(Math.random()<tdrop.rate[di]*(1+tlevel/10)){
					tcount++;					
					if(Math.random()<tlevel/10)tcount+=Math.floor(Math.log(tlevel+1));
				}
			}

			if(tcount<tdrop.min[di])tcount=tdrop.min[di];
			for(var tcounti=0;tcounti<tcount;tcounti++){
				CreateUnitWithPlace(titem,Unit[i].x+(Math.random()-0.5)*Unit[i].size,Unit[i].y+(Math.random()-0.5)*Unit[i].size);
			}			
		}		
	  }
      
      if(Unit[i].behavior=="Man" || Unit[i].behavior=="Animal_Plant_Eating" || Unit[i].behavior=="Animal_Meat_Eating"){
        CreateUnitWithPlace("Body",Unit[i].x,Unit[i].y);
      }
      
      Unit.splice(i,1);
      i--;
      
      continue;
    }
    
    //Unit speed control
    if(Unit[i].vx>Unit[i].vmax)Unit[i].vx=Unit[i].vmax;
    if(Unit[i].vy>Unit[i].vmax)Unit[i].vy=Unit[i].vmax;
    if(Unit[i].vx<-Unit[i].vmax)Unit[i].vx=-Unit[i].vmax;
    if(Unit[i].vy<-Unit[i].vmax)Unit[i].vy=-Unit[i].vmax;
	
	//Unit block move
	var block_flag=false;
	for(var j=0;j<Unit.length;j++){
		if(i==j)continue;
		
		//deco:false,ghost:false
		if(Unit[j].deco || Unit[j].ghost)continue;
		if(Unit[i].deco || Unit[i].ghost)continue;

		//layer2 moveable unit block half range
		if(Unit[i].block)continue;
		
		if(Unit[i].layer==2 && Unit[j].layer==2 && Unit[i].vmax>0 && Unit[j].vmax>0){
			if(!TestClose(Unit[i].x,Unit[i].y,Unit[j].x,Unit[j].y,(Unit[i].size+Unit[j].size)/5))continue;
		}else{
			if(!Unit[j].block)continue;
			if(!TestClose(Unit[i].x,Unit[i].y,Unit[j].x,Unit[j].y,(Unit[i].size+Unit[j].size)/2.5))continue;
		}	
		
		//push away
		var ix=Unit[i].x;
		var iy=Unit[i].y;
		var jx=Unit[j].x;
		var jy=Unit[j].y;
		
		var dx=jx-ix;
		var dy=jy-iy;
		
		var dd=Math.sqrt(dx*dx+dy*dy);
		
		if(dd<0.01)dd=0.01;
		
		if(dd>0){
			Unit[i].vx-=Unit[i].amax*dx/dd;
			Unit[i].vy-=Unit[i].amax*dy/dd;
		}
		
		block_flag=true;
		break;
	}
    
	//Unit move
	Unit[i].x+=Unit[i].vx;
	Unit[i].y+=Unit[i].vy;
	
	//playerskill
	if(Unit[i].type=="Player"){
		var tlevel=Player.skill.find("movespeed");
		Unit[i].x+=Unit[i].vx*Math.log(tlevel/10+1);
		Unit[i].y+=Unit[i].vy*Math.log(tlevel/10+1);
	}
    
    //Unit hunger change
    if(Unit[i].hungermax){
      Unit[i].hunger-=0.001;
      if(Unit[i].hunger<0){
        Unit[i].HP-=0.001;
        Unit[i].hunger=0;
      }
      
      if(Unit[i].hunger>Unit[i].hungermax){
        Unit[i].hunger=Unit[i].hungermax;
      }
      
      if(Unit[i].hunger>=0.7*Unit[i].hungermax){
        Unit[i].HP+=0.01;
		
		//playerskill
		if(Unit[i].type=="Player"){
			Unit[i].HP+=0.01*Player.skill.find("liferegen")/10;
		}
        
        if(Unit[i].HP>Unit[i].HPmax)Unit[i].HP=Unit[i].HPmax;
      }
    }
    
    //Unit interval change
    Unit[i].interval++;
	//playerskill
	if(Unit[i].type=="Player"){
		Unit[i].interval+=Player.skill.find("atkspeed")/10;
	}
    if(Unit[i].interval>Unit[i].intervalmax){
		Unit[i].interval=Unit[i].intervalmax;
	}
	
	
	//Unit change interval change
    Unit[i].change_interval+=1/FPS_low_rate;
    if(Unit[i].change_interval>Unit[i].change_intervalmax){
		//Unit Change
		var trun=UnitChangeOrigin.Find(Unit[i].behavior);
		if(trun.state==1){
		  trun.data.run(Unit[i]);
		}
		Unit[i].change_interval=0;
	}
	
  }
  RunTime.set("Unit Change");
  
  //Combine Close Same Item
  for(var i=0;i<Unit.length;i++){
  
	if(Unit[i].HP<=0)continue;
	if(Unit[i].behavior!="Item")continue;
	for(var j=0;j<Unit.length;j++){
	
		if(i==j)continue;
		if(Unit[j].HP<=0)continue;
		if(Unit[j].behavior!="Item")continue;
		if(Unit[i].type!=Unit[j].type)continue;
		
		if(TestClose(Unit[i].x,Unit[i].y,Unit[j].x,Unit[j].y,(Unit[i].size+Unit[j].size)/2)){
			Unit[i].size=Unit[i].size*Math.pow((Unit[i].count+Unit[j].count)/Unit[i].count,0.5);
			Unit[i].count+=Unit[j].count;
			Unit[i].HP=(Unit[i].HP*Unit[i].count+Unit[j].HP*Unit[j].count)/(Unit[i].count+Unit[j].count);
			Unit[i].interval=0;
			Unit[j].HP=0;
		}
		
		
	}	  
  }
  RunTime.set("Combine Item");
  
  CameraToPlayer();
  
  function SortByLayer(a,b){
    return a.layer-b.layer;
  }
  
  Unit.sort(SortByLayer);
  
  RunTime.set("sort");
  
  var tzoom=User.zoom;
  
  for(var i=0;i<Unit.length;i++){
	if(tPlayerFlag){
		if(Math.abs(Unit[i].x-tPlayerx)>Sight/2 || Math.abs(Unit[i].y-tPlayery)>Sight/2)continue;
	}
  
    var tx,ty,tw,th;
	
	//if find image use image to draw
	//or draw by drawtype
	var flag_drawtype=true;
	var tresult=GameImage.find(Unit[i].type);
	if(tresult.state==1){
		tx=(Unit[i].x-Unit[i].size/2)*normal_w;
        ty=(Unit[i].y-Unit[i].size/2)*normal_w;
		
        tw=normal_w*Unit[i].size;
        th=normal_w*Unit[i].size;
        tx-=User.x;
        ty-=User.y;
		
		if(Unit[i].vx>=0){
			ctx.drawImage(tresult.data,tx*tzoom+base_w/2,ty*tzoom+base_h/2,tw*tzoom,th*tzoom);
		}else{
			ctx.scale(-1,1);
			ctx.drawImage(tresult.data,-(tx*tzoom+base_w/2+tw*tzoom),ty*tzoom+base_h/2,tw*tzoom,th*tzoom);
			ctx.scale(-1,1);
		}
		flag_drawtype=false;
	}
    
	if(flag_drawtype){
		ctx.fillStyle=Unit[i].color;
		ctx.strokeStyle=Unit[i].color;
		
		switch (Unit[i].drawtype){
		  case "Rect":
			tx=(Unit[i].x-Unit[i].size/2)*normal_w;
			ty=(Unit[i].y-Unit[i].size/2)*normal_w;
			tw=normal_w*Unit[i].size;
			th=normal_w*Unit[i].size;
			tx-=User.x;
			ty-=User.y;
			ctx.fillRect(tx*tzoom+base_w/2,ty*tzoom+base_h/2,tw*tzoom,th*tzoom);
		   break;
		  case "Circle":
			tx=Unit[i].x*normal_w;
			ty=Unit[i].y*normal_w;
			tw=normal_w*Unit[i].size;
			tx-=User.x;
			ty-=User.y;
			ctx.beginPath();
			ctx.arc(tx*tzoom+base_w/2,ty*tzoom+base_h/2,tw/2*tzoom,0,2*Math.PI);
			ctx.fill();
			break;
		  case "Full":
			ctx.fillRect(0,0,base_w,base_h);
			break;
		  case "Line":
			ctx.beginPath();
			if(Unit[i].width){
			  ctx.lineWidth=Unit[i].width*tzoom; 
			}else{
			  ctx.lineWidth=1*tzoom;
			}
			var tx1=Unit[i].x-Math.cos(Unit[i].angle)*Unit[i].size/2;
			var ty1=Unit[i].y-Math.sin(Unit[i].angle)*Unit[i].size/2;
			var tx2=Unit[i].x+Math.cos(Unit[i].angle)*Unit[i].size/2;
			var ty2=Unit[i].y+Math.sin(Unit[i].angle)*Unit[i].size/2;
			
			tx1*=normal_w;
			ty1*=normal_w;
			tx2*=normal_w;
			ty2*=normal_w;

			tx1-=User.x;
			ty1-=User.y;
			tx2-=User.x;
			ty2-=User.y;
			
			ctx.moveTo(tx1*tzoom+base_w/2,ty1*tzoom+base_h/2);
			ctx.lineTo(tx2*tzoom+base_w/2,ty2*tzoom+base_h/2);
			ctx.stroke();

			break;
		  default:
			ctx.fillRect(tx*tzoom+base_w/2,ty*tzoom+base_h/2,tw*tzoom,th*tzoom);
		}
	}
	
	//now display all basic unit info
	//if(InfoMode=="none")continue;
    
    //Display HP for not deco and is hunger
     //Display HP
      //Base white
    if(!Unit[i].state_display)continue;
    ctx.fillStyle="rgba(255,255,255,0.7)";
    tx=(Unit[i].x-Unit[i].size/2)*normal_w;
    ty=(Unit[i].y-Unit[i].size/2)*normal_w-6;
    tx-=User.x;
    ty-=User.y;
    
    tw=normal_w*Unit[i].size;
    th=4;
    
    ctx.fillRect(tx*tzoom+base_w/2,ty*tzoom+base_h/2,tw*tzoom,th*tzoom);
    
      //Front green to yellow to red
    var thp_state=Unit[i].HP/Unit[i].HPmax;
    if(thp_state>0.7){
      ctx.fillStyle="#22ee22";
    }else if(thp_state>0.3){
      ctx.fillStyle="#eeee22";
    }else{
      ctx.fillStyle="#ee2222";
    }
    
    tx=(Unit[i].x-Unit[i].size/2)*normal_w;
    ty=(Unit[i].y-Unit[i].size/2)*normal_w-6;
    tx-=User.x;
    ty-=User.y;
    
    tw=normal_w*Unit[i].size*Unit[i].HP/Unit[i].HPmax;
    th=4;
    
    ctx.fillRect(tx*tzoom+base_w/2,ty*tzoom+base_h/2,tw*tzoom,th*tzoom);
    
     //Display hunger
      //Base white
    if(Unit[i].deco || !Unit[i].hungermax)continue;
    ctx.fillStyle="rgba(255,255,255,0.7)";
    tx=(Unit[i].x-Unit[i].size/2)*normal_w;
    ty=(Unit[i].y-Unit[i].size/2)*normal_w-12;
    tx-=User.x;
    ty-=User.y;
    
    tw=normal_w*Unit[i].size;
    th=4;
    
    ctx.fillRect(tx*tzoom+base_w/2,ty*tzoom+base_h/2,tw*tzoom,th*tzoom);
    
      //Front yellow
    ctx.fillStyle="#eeee22";
    tx=(Unit[i].x-Unit[i].size/2)*normal_w;
    ty=(Unit[i].y-Unit[i].size/2)*normal_w-12;
    tx-=User.x;
    ty-=User.y;
    
    tw=normal_w*Unit[i].size*Unit[i].hunger/Unit[i].hungermax;
    th=4;
    
    ctx.fillRect(tx*tzoom+base_w/2,ty*tzoom+base_h/2,tw*tzoom,th*tzoom);
    
  }
  
    RunTime.set("Draw");
	
	BlockUnit.unittoblock();
	
	var tindex=Find_Player_Index();

	if(tindex>=0){
		var tx=Unit[tindex].x;
		var ty=Unit[tindex].y;
		Unit=[];
		BlockUnit.getunit(tx,ty);
	}
	
  
  //RunTime.log();
  
  if(InfoMode=="none"){
	requestAnimationFrame(Draw_Refresh);
	return;
  }
  
	//border display
	function Border_Display(){
		var tx,ty,tw,th;
		ctx.strokeStyle="rgba(0,0,0,0.3)";
		ctx.lineWidth=tzoom;
		/*
		tx=0*normal_w;
		ty=0*normal_w;
		tw=normal_w*50;
		th=normal_w*50;
		tx-=User.x;
		ty-=User.y;*/
		
		tx=-normal_w*Sight/2;
		ty=-normal_w*Sight/2;
		tw=normal_w*Sight;
		th=normal_w*Sight;

		var x0=tx*tzoom+base_w/2;
		var x1=tx*tzoom+base_w/2+tw*tzoom;
		var y0=ty*tzoom+base_h/2;
		var y1=ty*tzoom+base_h/2+th*tzoom;

		ctx.beginPath();
		ctx.moveTo(x0,y0);
		ctx.lineTo(x0,y1);
		ctx.lineTo(x1,y1);
		ctx.lineTo(x1,y0);
		ctx.lineTo(x0,y0);
		ctx.stroke();
	}
	Border_Display();
  
  //Display txt
  ctx.font=4*normal_w+"px Arial";
  
  ctx.fillStyle="rgba(240,180,180,0.7)";
  ctx.fillText("FPS:"+Get_FPS(),normal_w,5*normal_w);
  
  ctx.fillStyle="rgba(0,0,0,0.7)";
  ctx.fillText("Unit Count:"+Unit.length,normal_w,10*normal_w);
  
  ctx.fillStyle="rgba(0,0,0,0.5)";
  ctx.fillText("X:"+tPlayerx.toFixed(1)+" ,Y:"+tPlayery.toFixed(1),normal_w,15*normal_w);
  
  switch(World.season){
	case "Spring":
		ctx.fillStyle="#4db135";
	break;
	case "Summer":
		ctx.fillStyle="#771e1a";
	break;
	case "Autumn":
		ctx.fillStyle="#d59017";
	break;
	case "Winter":
		ctx.fillStyle="#0294d0";
	break;
  }
  ctx.fillText("Season: "+World.season,normal_w,20*normal_w);
  
  
  if(World.diaster==""){
	ctx.fillStyle="rgba(255,255,255,0.5)";
  }else{
	ctx.fillStyle="rgba(100,0,0,0.5)";
  }
  ctx.fillText("Diaster: "+World.diaster,normal_w,25*normal_w);
  
  requestAnimationFrame(Draw_Refresh);
}

Draw_Refresh();

//Control button

function ZoomUp(){
  User.zoom*=1.25;
  if(User.zoom>100)User.zoom=100;
}

function ZoomDown(){
  User.zoom/=1.25;
  if(User.zoom<0.01)User.zoom=0.01;
}

function InfoChange(){
	switch(InfoMode){
		case "none":
			InfoMode="All";
		break;
		default:
			InfoMode="none";
	}
}

function OpenShop(){
	UI_shop_reset();
	forward_btn("#shop");
}

function OpenBackpack(){
	UI_backpack_reset();
	forward_btn("#backpack");	
}

function OpenSkills(){
	UI_skills_reset();
	forward_btn("#skills");	
}


function OpenSetting(){
	UI_setting_reset();
	forward_btn("#setting");	
}

//find player
function Find_Player_Index(){
	var tindex=-1;
	for(var i=0;i<Unit.length;i++){
		if(Unit[i].type=="Player"){
			tindex=i;
			break;
		}
	}
	return tindex;
}

function CameraToPlayer(){
	//find player
	var tindex=Find_Player_Index();

	if(tindex>=0){
		var tobj=Unit[tindex];
		
		User.x=tobj.x*normal_w;
		User.y=tobj.y*normal_w;
		
		if(move_pad.flag){
			tobj.vx=move_pad.dx*move_pad.k*tobj.vmax;
			tobj.vy=move_pad.dy*move_pad.k*tobj.vmax;			
		}else{
			tobj.vx=0;
			tobj.vy=0;
		}
		
		return;
	}
}

//back_btn
function back_btn(obj_id){
	var tobj=document.querySelector(obj_id);
	PauseFlag=false;
	tobj.style.left="-100vw";
}

//forward_btn
function forward_btn(obj_id){	
	var tobj=document.querySelector(obj_id);
	PauseFlag=true;
	tobj.style.left="0vw";
}

function ClickPlace(){	
  var tx=(mouse_data.down.x+User.x-base_w/2)/normal_w;
  var ty=(mouse_data.down.y+User.y-base_h/2)/normal_w;
}