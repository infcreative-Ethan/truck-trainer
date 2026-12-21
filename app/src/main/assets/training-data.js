(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.TrainingData=v;})(typeof globalThis==='undefined'?this:globalThis,function(){
'use strict';
const groups=[
 ['cab','驾驶室','Cab & start'],['lights','外部灯光','Lighting'],['engine','发动机舱','Engine bay'],['axle','转向轴','Steering axle'],['side','车身侧面','Tractor side'],['coupling','牵引连接','Coupling'],['trailer','挂车','Trailer']
];
// Original bilingual study phrases, not official verbatim test wording.
const raw=[
['air','cab','Air brake system','气压制动系统','气压表、调压器、漏气、低压报警和紧急制动；按车辆说明完成实际演示。','I will check the air pressure gauges, leakage, low-air warning and emergency brake operation.','低气压报警失效',[21,29]],
['park','cab','Parking & trailer brakes','驻车制动与挂车制动','独立检查牵引车和挂车驻车制动是否能保持车辆静止。','I check each parking brake separately to make sure it holds the vehicle.','驻车制动无法保持车辆',[70,66]],
['service','cab','Service brake','行车制动踏板','低速制动时车辆应有效停止，且无明显向一侧偏移。','I check that the foot brake brings the vehicle to a straight, controlled stop.','制动时车辆向一侧偏移',[46,80]],
['indicators','cab','Indicator lights','仪表指示灯','观察远光、转向、双闪等相应指示灯是否与操作一致。','I check that the high-beam, turn and hazard indicators match their controls.','方向灯打开但仪表无指示',[46,29]],
['emergency','cab','Emergency equipment','应急设备','检查灭火器固定、充装状态及适用性，反光警示三角架和必要保险丝。','I verify that the required emergency equipment is present, secured and ready for use.','灭火器缺失或未固定',[83,82]],
['windshield','cab','Windshield & mirrors','挡风玻璃与后视镜','玻璃清洁、无妨碍视线的破损；后视镜和支架牢固、视野调整正确。','I inspect the windshield and mirrors for a clear view, damage and secure mounting.','镜面松动，挡风玻璃有遮挡',[51,12]],
['wipers','cab','Wipers and washers','雨刷与喷水器','检查雨刷片、雨刷臂、喷液与清洁效果。','I check that both wipers and the washer work and that the blades are in good condition.','雨刷片脱落或喷水器不工作',[26,12]],
['heater','cab','Heater & defroster','暖风与除霜装置','验证暖风及玻璃除雾、除霜功能正常。','I operate the heater and defroster to confirm that they work.','前挡风玻璃无法除雾',[79,43]],
['horn','cab','Horn','喇叭','检查车辆配备的喇叭是否正常发声。','I confirm that the horn works.','喇叭没有声音',[42,59]],
['headlights','lights','Headlights & front lights','前照灯及前部灯光','检查近光、远光、前部转向和必要的示宽灯是否正常，灯罩完好。','I verify that the front lamps operate and that their lenses are secure and undamaged.','前照灯不亮或灯罩破损',[12,49]],
['sideLights','lights','Side marker lights','侧标志灯','检查牵引车及挂车两侧示廓灯、侧标志灯、反光片。','I inspect the side markers and reflectors for operation, correct color and damage.','侧标志灯缺失',[56,23]],
['tailLight','lights','Tail, brake and turn lamps','尾灯、制动灯及转向灯','确认尾灯、制动灯、转向灯、双闪等后部灯光正确工作。','I verify that the rear running, stop, signal and hazard lamps illuminate correctly.','一侧制动灯失效',[90,68]],
['lensesFront','engine','Front lenses','前灯罩','灯罩固定、完整、干净，颜色正确。','I inspect the front lenses for damage, cleanliness and correct color.','灯罩严重碎裂或松动',[9,69]],
['fluids','engine','Fluid levels','液位','按车辆规定检查机油、冷却液和动力转向液等液位。不要打开高温加压的冷却液盖。','I check the applicable fluid levels at their proper inspection points.','液位低于规定范围',[58,17]],
['leaks','engine','Fluid and air leaks','液体与气体泄漏','观察发动机、变速器周围、管路和地面有无泄漏迹象。','I look for fluid drips, puddles and damaged or leaking hoses.','地面有明显新鲜油迹',[43,84]],
['steering','engine','Steering box, hoses & linkage','转向机、软管与连杆','转向机固定无泄漏，软管完好，连杆和球节无松旷，紧固件与销齐全。','I examine the steering box, hoses, rods and joints for security, wear and leaks.','转向球节松旷或销缺失',[26,68]],
['tires','axle','Tires','轮胎','用压力表和胎纹深度尺检查；转向轴胎纹至少 4/32 in，其他轮胎至少 2/32 in；无露帘线、鼓包等损伤。','I check inflation with a gauge, inspect the sidewalls and measure the tread. The steering tires need at least four thirty-seconds of an inch.','转向轮胎 3/32 in 或侧壁鼓包',[24,56]],
['rims','axle','Rims','轮辋','没有裂纹、变形、违规焊修，螺栓孔没有扩大变形。','I examine the rims for damage, distortion, unsuitable weld repairs and elongated holes.','轮辋有裂纹',[41,56]],
['lug','axle','Lug nuts and studs','轮毂螺母与螺柱','紧固件齐全且不松动，留意锈迹、光亮螺纹及损坏螺柱。','I verify that every lug nut and stud is present and secure, with no signs of movement.','缺失轮毂螺母',[49,56]],
['suspension','axle','Springs, mounts, U-bolts, airbags, shocks','悬挂、U 型螺栓、空气弹簧和减振器','弹簧无断裂或移位；支架与螺栓固定；气囊无损伤或漏气；减振器固定，无明显泄漏。','I inspect the suspension for damaged or displaced springs, secure hardware, sound air bags and properly mounted shocks.','空气弹簧破损或 U 型螺栓松动',[60,25]],
['brakeHose','axle','Brake hoses and lines','制动软管及管路','固定良好，无磨损、裂缝和泄漏，接头紧固。','I inspect the brake lines, hoses and fittings for wear, secure routing and leaks.','制动软管摩擦破损',[77,43]],
['contam','axle','Brake contamination','制动摩擦面污染','检查可见制动摩擦部件是否沾有油脂、油液或其他影响摩擦的污染物。','I look for oil, grease or other contamination on the visible brake friction surfaces.','制动摩擦面有油脂',[64,69]],
['reflectorsSide','side','Lenses & reflectors','侧面灯罩与反光片','清洁、固定、完好、颜色符合对应位置。','I check the side lenses and reflectors for condition, security and color.','反光片脱落',[35,28]],
['mirrors','side','Traffic monitoring devices','后视镜及监控装置','两侧镜体、支架和适用的监控装置完整，牢固且清洁。','I check both mirror assemblies for a usable view and secure mounts.','镜架松动',[19,15]],
['battery','side','Battery and box','电池及电池箱','电池固定，箱盖牢靠，端子和线缆无明显腐蚀或损伤。','I verify that the battery is held in place and its cables and enclosure are in good condition.','电池箱未锁好',[34,74]],
['fuel','side','Fuel & DEF tanks','燃油箱及尿素液箱','油箱及支架牢固，盖子正确关闭，箱体和管路无泄漏。','I check that the fuel and DEF tanks are secured, capped and free from leaks.','油箱泄漏或盖子松脱',[23,67]],
['frame','side','Frame & tandem release','车架及串联轴释放机构','车架和横梁无严重损伤，适用的滑动串联轴锁销完全锁定。','I inspect the frame and crossmembers and confirm the tandem locking system is secured.','串联轴锁销未锁入',[73,77]],
['airElectric','coupling','Air & electrical connections','气管、电缆与连接头','两端接头牢靠、密封，气管与电缆无磨损、泄漏且有足够活动余量。','I inspect both ends of the air lines and electrical cable for secure connections, condition and safe routing.','气管接头泄漏或电缆拖地',[28,28]],
['fifth','coupling','Fifth wheel skid plate','第五轮牵引座','检查牵引座固定、裂损、过度磨损及适用的润滑状态。','I inspect the fifth wheel plate and mounting for security, damage, wear and proper lubrication.','牵引座安装松动',[45,52]],
['kingpin','coupling','Kingpin, apron & gap','主销、挂车底板及间隙','可见主销与底板无弯曲、裂损；挂车底板贴合牵引座，不应有异常间隙。','I check the kingpin and apron for damage and confirm that the apron seats flush on the fifth wheel.','挂车底板与牵引座有间隙',[62,25]],
['locks','coupling','Locking jaws, release arm & safety latch','锁爪、释放杆和安全锁','锁爪正确夹住主销杆部；释放杆、安全锁和适用滑动锁销处于锁定位置。','I verify that the locking jaws surround the kingpin shank and that the release and safety devices are locked.','锁爪没有包住主销杆部',[64,60]],
['landing','trailer','Landing gear & clearance','支腿及转弯间隙','行驶前支腿完全收起，摇柄固定，底脚和支架完好；牵引车转弯空间足够。','I confirm that the landing gear is fully raised, the handle is secured and turning clearance is adequate.','支腿未完全收起',[29,65]],
['tape','trailer','Reflective conspicuity tape','挂车反光条','侧面和后部规定的反光条存在、牢固且清洁。','I inspect the required reflective tape on the trailer sides and rear.','反光条大面积脱落',[57,46]],
['rear','trailer','Rear lenses and reflectors','挂车后部灯罩与反光片','尾部灯罩及反光装置固定、清洁、无裂损且颜色正确。','I inspect the rear lenses and reflectors for correct color, condition and security.','尾部灯罩破损',[91,62]],
['trailerTires','trailer','Trailer tires & wheels (additional)','挂车轮胎与车轮（补充）','适用轮胎胎纹至少 2/32 in，检查压力、损伤、轮辋及紧固件。','I check the trailer tires with a pressure and tread gauge and inspect the rims and fasteners.','挂车轮胎胎纹 1/32 in',[72,78]]
];
const items=raw.map(([id,group,en,zh,check,phrase,bad,pos])=>({id,group,en,zh,check,phrase,bad,pos}));
const air=[
 {id:'cutout',title:'调压器切出',en:'Governor cutout',hint:'模拟车辆的表压达到规定切出点后应停止升压。参考范围约 120–140 psi，以车型规格为准。',phrase:'I confirm the gauges work and observe the governor cutout pressure.'},
 {id:'leak',title:'施压漏气测试',en:'Applied leakage',hint:'组合车辆在初始压降稳定后，持续踩住制动 60 秒，压降不应超过 4 psi。游戏计时为 10 倍速。',phrase:'I hold the applied brake and compare the one-minute pressure loss with the limit.'},
 {id:'warning',title:'低气压报警',en:'Low-air warning',hint:'模拟按下并松开制动踏板降低压力，报警应在低于 55 psi 之前启动。',phrase:'I observe the pressure at which the low-air warning comes on.'},
 {id:'emergency',title:'紧急制动装置',en:'Emergency brakes',hint:'模拟继续降压；参考 20–45 psi 或该车制造商规格。挂车阀应同时或先于牵引车阀动作。',phrase:'I observe the trailer and tractor emergency brake valve activation pressures.'}
];
const coupling=[
 {cn:'检查牵引座、锁爪和主销',en:'Inspect fifth wheel and kingpin',desc:'确认牵引座、安装、主销状态和锁止准备符合车辆要求。',state:'inspect'},
 {cn:'清理作业区并可靠固定挂车',en:'Secure trailer and clear the area',desc:'确保车辆不会移动，作业区清空，检查货物和支撑。',state:'secure'},
 {cn:'将牵引车与挂车直线对准',en:'Align the tractor',desc:'通过两侧观察位置，保持车组对正。',state:'align'},
 {cn:'缓慢接近后固定牵引车',en:'Approach and secure tractor',desc:'模拟接近至牵引座接触挂车后停车，使用驻车与空挡。',state:'approach'},
 {cn:'检查挂车高度及主销对准',en:'Check the trailer height',desc:'挂车高度必须处于适配范围，避免错误接合。',state:'height'},
 {cn:'连接并检查两条气路',en:'Connect the air lines',desc:'在模拟中对应连接红色供气线与蓝色控制线，检查密封和走向。',state:'airlines'},
 {cn:'给挂车气路供气并检查制动工作',en:'Charge and check trailer air system',desc:'确认气路不会交叉，系统正常，按车辆规范检查制动。',state:'charge'},
 {cn:'重新固定挂车制动',en:'Secure trailer brakes',desc:'在模拟接合前确保挂车保持静止。',state:'trailerBrake'},
 {cn:'缓慢接合主销与牵引座',en:'Engage fifth wheel',desc:'驾驶操作在游戏中简化成一步，状态显示为接合。',state:'engage'},
 {cn:'模拟拉动确认连接牢固',en:'Tug check',desc:'在适当安全条件下检验连接，不以拉动取代目视检查。',state:'tug'},
 {cn:'固定车辆并目视检查锁止和贴合',en:'Secure and visually verify lock',desc:'核实锁爪夹住主销杆部、锁杆和安全装置到位，无异常间隙。',state:'lock'},
 {cn:'连接电缆并复查线路',en:'Connect electrical cable',desc:'确认线路连接、固定和转弯余量。',state:'electric'},
 {cn:'完全收起支腿并固定摇柄',en:'Raise and secure landing gear',desc:'确认支腿完全收起、手柄固定，车架与支腿有足够间隙。',state:'raise'},
 {cn:'完成检查并收好轮挡',en:'Final check and remove chocks',desc:'只在确认车组安全且准备好移动后结束模拟作业。',state:'finish'}
];
const uncoupling=[
 {cn:'选择承载力足够的平整位置并对直车组',en:'Position the rig',desc:'确认地面和空间可安全支撑挂车。',state:'position'},
 {cn:'固定挂车和牵引车，释放锁爪受力',en:'Secure brakes and relieve jaw pressure',desc:'按车辆程序处理受力和驻车，避免挂车移动。',state:'secure'},
 {cn:'如需轮挡，可靠挡住挂车车轮',en:'Chock trailer wheels',desc:'确认挂车不会意外滚动。',state:'chock'},
 {cn:'放下支腿至稳定承载位置',en:'Lower landing gear',desc:'确认支腿与地面接触且正确支撑。',state:'lower'},
 {cn:'断开并妥善固定气管与电缆',en:'Disconnect air and electrical lines',desc:'避免连接线被拉断或拖地。',state:'disconnect'},
 {cn:'解开第五轮锁止装置',en:'Release fifth wheel lock',desc:'仅在挂车得到可靠支撑和固定后进行。',state:'release'},
 {cn:'部分驶离后停车并确认支腿稳定',en:'Pull partly clear and verify supports',desc:'模拟牵引车仍位于挂车下方时复查地面、支腿和稳定性。',state:'partial'},
 {cn:'确认安全后完全驶离',en:'Pull tractor clear',desc:'检查周边空间，缓慢直线驶离。',state:'finish'}
];
const q=(category,en,zh,answer,wrong1,wrong2,why)=>({category,en,zh,answer,wrong:[wrong1,wrong2],why});
const quiz=[
q('车辆检查','What should you use to check tire pressure?','检查胎压应使用什么？','Tire pressure gauge / 胎压表','Kick the tire / 踢轮胎','Look at tire color / 看颜色','仅凭踢击或观察不能确定气压。'),
q('车辆检查','Minimum tread depth on steering tires?','转向轴轮胎最低胎纹深度？','4/32 inch','2/32 inch','1/32 inch','转向轴为4/32英寸，其他轮胎为2/32英寸。'),
q('车辆检查','Minimum tread depth on other tires?','非转向轴轮胎最低胎纹深度？','2/32 inch','1/32 inch','0/32 inch','普通其他轮胎须至少2/32英寸。'),
q('车辆检查','A sidewall has a bulge. What should you do?','轮胎侧壁鼓包意味着什么？','Report the defect / 报告缺陷','Add fuel / 加油','Ignore it / 忽略','鼓包可能代表结构损伤。'),
q('车辆检查','What can rust trails around a lug nut indicate?','轮毂螺母附近锈迹可能表明什么？','Loose fastener / 紧固件松动','Full fuel tank / 油箱满','Correct pressure / 胎压正确','需进一步检查螺母固定情况。'),
q('车辆检查','What is an unacceptable rim condition?','哪项是不可接受的轮辋状态？','Visible crack / 可见裂纹','Clean surface / 清洁表面','Secure mounting / 固定牢靠','裂纹需要检查处理。'),
q('车辆检查','What do you check on brake hoses?','检查制动软管重点是？','Wear, routing and leaks / 磨损、走向、泄漏','Paint color / 油漆颜色','Radio volume / 收音机音量','损坏或漏气影响制动。'),
q('车辆检查','What may reduce friction on brakes?','什么可能降低制动摩擦？','Oil or grease / 油污','Clean dry surface / 清洁干燥表面','Secure hardware / 紧固件','油液污染能影响摩擦性能。'),
q('车辆检查','What must a mirror provide?','后视镜需要满足什么？','Clear usable view / 清晰视野','Loose mount / 松动支架','Decorative cover / 装饰盖','镜体调整与固定都很重要。'),
q('车辆检查','How should landing gear be before travel?','行驶前挂车支腿应处于何状态？','Fully raised / 完全收起','Halfway down / 放下一半','Dragging on ground / 拖地','支腿收起并固定摇柄。'),
q('车辆检查','What should you look for around fuel tanks?','燃油箱周围主要检查什么？','Leaks and secure mounts / 泄漏与固定','Radio wiring only / 仅收音机线','Tire tread only / 仅胎纹','箱体、支架、盖子及管路都需关注。'),
q('车辆检查','What should windshield wipers do?','雨刷及喷水器应做到什么？','Clear the windshield effectively / 有效清洁玻璃','Obstruct the view / 遮挡视线','Only look clean / 仅看起来干净','实际验证清洁效果。'),
q('挂接','What must lock around the kingpin shank?','哪部分必须包住主销杆部？','Fifth-wheel jaws / 第五轮锁爪','Front tire / 前轮','Air gauge / 气压表','锁爪正确闭合是关键连接检查项目。'),
q('挂接','What is an unsafe apron condition?','挂车底板与牵引座的异常状态？','Visible gap / 明显间隙','Flush seating / 紧密贴合','Secure mounting / 牢固安装','异常间隙可能表示接合不正确。'),
q('挂接','What is the red air line typically called?','红色气管通常是什么？','Supply/emergency line / 供气应急管','Electrical cord / 电线','Service control line / 控制气路','北美常见红色供气、蓝色控制；按车辆标识核实。'),
q('挂接','What is the blue air line typically called?','蓝色气管通常是什么？','Service control line / 行车制动控制气路','Supply line / 供气管','Fuel line / 油管','蓝色常见为控制气路。'),
q('挂接','Is a tug check enough on its own?','仅做试拉就足够了吗？','No, visually check locking too / 还须目视确认','Yes, always / 总是足够','Only check lights / 只查灯','试拉不能代替锁爪和贴合检查。'),
q('挂接','Before releasing the fifth wheel on a parked trailer, what matters?','解开停放挂车牵引座前什么重要？','Trailer is secure and supported / 挂车可靠固定支撑','Landing gear fully raised / 支腿收起','Trailer rolling freely / 挂车自由滚动','避免挂车移动或坠落。'),
q('气刹','In the modeled combination-vehicle applied leak test, maximum one-minute drop?','模拟组合车施压漏气测试，一分钟上限？','4 psi','8 psi','15 psi','稳定后计时一分钟，组合车辆限值4 psi。'),
q('气刹','When must the low-air warning activate in the PA test reference?','宾州测试参考低气压警示在何时前启动？','Before below 55 psi / 低于55 psi前','Only at zero / 归零时','At any random value / 任意值','需按制造商规定识别警示，参考55 psi。'),
q('气刹','Typical governor cutout reference range?','调压器切出参考区间？','120–140 psi','20–45 psi','5–10 psi','车型规格优先，参考120–140 psi。'),
q('气刹','Typical emergency brake activation reference range?','紧急制动动作参考区间？','20–45 psi','85–100 psi','120–140 psi','按车辆规格及官方手册核实。'),
q('气刹','Why is a low-air warning important?','低气压报警有什么意义？','Warns of pressure loss / 提醒压力不足','Measures fuel / 测油量','Controls lights / 控制灯光','压力不足可能妨碍系统工作。'),
q('气刹','What does a dual air system provide?','双回路气压系统有什么作用？','Separate backup circuits / 独立备用回路','Two fuel tanks / 双油箱','Two steering wheels / 双方向盘','一个回路失压并不等同两个回路同步失压。'),
q('气刹','What controls normal slowing or stopping?','正常减速、停车由什么控制？','Service brake / 行车制动','Mirror / 后视镜','Landing gear / 支腿','行车制动用于正常减速。'),
q('驾驶','What happens to turning clearance on a combination vehicle?','半挂车转弯时应特别观察什么？','Trailer off-tracking / 挂车内轮差','Only the hood / 只看车头','Only speedometer / 只看速度表','挂车轮迹与牵引车不同。'),
q('驾驶','What is a safer response when uncertain of backing clearance?','倒车时无法确认空间时怎么办？','Stop and check safely / 安全停车检查','Accelerate / 加速','Ignore mirrors / 忽视后视镜','确认间隙再继续。'),
q('驾驶','Before leaving the cab for a look, what is required?','下车查看前游戏训练什么？','Stop, secure parking brake and neutral / 停车驻车挂空挡','Keep moving / 继续移动','Release every brake / 松开制动','可靠固定车辆。'),
q('驾驶','What is a pull-up in backing practice?','倒车练习中的 pull-up 是什么？','A forward adjustment / 向前调整','A tire pressure check / 胎压检查','A horn signal / 鸣笛','倒车时为修正位置而向前移动。'),
q('驾驶','How should a combination vehicle approach a tight turn?','接近狭窄转弯时要？','Slow down and check clearance / 减速观察空间','Ignore trailer / 忽略挂车','Increase speed / 加速','预留车组转弯空间。'),
q('驾驶','What is the intended forward-stop skill?','前进定点停车练什么？','Judging the front position / 判断车头位置','Disconnecting the trailer / 分挂','Changing tires / 换胎','判断车头前端相对于停止区域的位置。'),
q('驾驶','What is articulation angle?','铰接角是什么？','Angle between tractor and trailer / 车头与挂车方向夹角','Angle of the cabin seat / 座椅角度','Road slope only / 仅坡度','可用于观察车组趋向折角。'),
q('驾驶','What is the purpose of pre-trip inspection?','行前检查的目的是什么？','Find safety defects before travel / 出车前识别缺陷','Increase engine power / 提升动力','Avoid checking brakes / 避免查制动','用于发现可能影响安全的缺陷。'),
q('车辆检查','What should emergency equipment be?','应急设备应满足什么？','Present and secured / 齐备并固定','Hidden and inaccessible / 难以取得','Used as decoration / 装饰','需在需要时可用。'),
q('车辆检查','Why check defroster operation?','为什么检查除霜装置？','Maintain visibility / 保持视线','Increase fuel capacity / 增加油箱容量','Activate landing gear / 操作支腿','玻璃清晰是安全驾驶基础。'),
q('车辆检查','What should be verified on side reflectors?','反光装置检查什么？','Present, secure and visible / 齐全固定可见','Only their price / 仅检查价格','Always painted black / 必须涂黑','反光装置必须正确工作。')
];
quiz.push(
 q('气刹','What should a parking brake do during its functional check?','驻车制动功能检查中应有什么表现？','Hold the vehicle / 保持车辆静止','Let it roll freely / 自由滚动','Increase engine speed / 提高转速','驻车制动的功能是保持车辆静止。'),
 q('气刹','What should a service brake stop feel like?','行车制动测试时正常的停车表现是什么？','Prompt and straight / 及时且平稳直线停车','Delayed response / 明显迟滞','Strong pull to one side / 明显跑偏','跑偏、迟滞等现象需要检查。'),
 q('气刹','Why check tractor and trailer parking brakes separately?','为什么分开检查牵引车和挂车驻车制动？','Verify each brake can hold / 分别确认保持能力','Check fuel economy / 测油耗','Test the radio / 测收音机','组合车的两部分需要各自验证。'),
 q('气刹','Which control is typically yellow?','北美常见哪个制动控制阀是黄色？','Tractor parking brake / 牵引车驻车制动','Trailer supply valve / 挂车供气阀','Headlight switch / 大灯','按实际车辆标识确认。'),
 q('气刹','Which control is typically red?','北美常见哪个控制阀是红色？','Trailer air supply / 挂车供气阀','Windshield wiper / 雨刷','Horn / 喇叭','红色通常为挂车供气控制。'),
 q('驾驶','Why does the trailer track inside the tractor path?','转弯时为什么挂车轮通常走内侧？','Articulated geometry / 铰接车组几何关系','Trailer lights / 挂车灯光','Fuel level / 油量','车头和挂车轴的路径不同，需观察间隙。'),
 q('驾驶','What does a growing articulation angle indicate?','铰接角持续增加说明什么？','Tractor and trailer axes diverge / 车头挂车方向差变大','The brakes are always normal / 制动一定正常','The vehicle is aligned / 车组已经对直','检查方向差与空间，避免过度折角。'),
 q('驾驶','When should you correct a backing mistake?','倒车发现轨迹明显偏离时怎么办？','Stop and reassess / 停车重新观察','Accelerate blindly / 盲目加速','Close the mirrors / 遮住后视镜','应先确认安全空间再调整。'),
 q('车辆检查','What does the term fifth wheel refer to?','第五轮（fifth wheel）指什么？','Tractor coupling plate / 牵引座','A spare tire / 备用轮胎','Cab mirror / 车门后视镜','牵引座负责连接半挂车。'),
 q('车辆检查','What does the term landing gear refer to?','Landing gear 指什么？','Trailer support legs / 挂车支腿','Steering linkage / 转向拉杆','Air tank / 储气罐','支腿用于脱挂后的支撑。'),
 q('车辆检查','What does the term lug nut refer to?','Lug nut 指什么？','Wheel fastener / 车轮螺母','Engine filter / 发动机滤芯','Trailer door latch / 挂车门锁','车轮紧固件是检查项目之一。'),
 q('车辆检查','What should you do if a safety-related defect is found?','发现可能影响安全的车辆缺陷时应怎么办？','Report and resolve before operation / 报告并处理后再运行','Ignore the defect / 忽略','Hide it / 隐瞒','车辆缺陷应按要求报告并处理。')
);
return {groups,items,air,coupling,uncoupling,quiz};
});
