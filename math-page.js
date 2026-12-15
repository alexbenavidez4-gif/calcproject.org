/* CalcProject.org math calculators (page logic shared by each math calculator page; the math itself is in math-engine.js). */

  const FN={"linear": {"l": "linear"}, "quadratic": {"q": "quadratic"}, "slope": {"m": "slope"}, "derivative": {"d": "derivative"}, "integral": {"i": "integral"}, "pythagorean": {"h": "pythagHyp", "l": "pythagLeg"}, "trig": {"s": "trig", "a": "trigAngle"}, "percent": {"of": "percentOf", "is": "percentIs", "chg": "percentChange"}, "fraction": {"f": "fraction"}, "gcf-lcm": {"g": "gcdlcm"}, "statistics": {"s": "stats"}, "inflation": {"h": "inflationCpi", "r": "inflationRate"}, "temperature": {"c": "cToF", "f": "fToC"}, "time": {"t": "timeCalc"}, "hours": {"d": "hoursShift", "w": "hoursWeek"}, "percentinc": {"chg": "percentChange", "up": "percentUp", "down": "percentDown"}, "mindec": {"m": "minToDec", "h": "hmToDec", "d": "decToHm"}, "roman": {"to": "toRoman", "from": "fromRoman"}, "primefactor": {"p": "primeFactorization"}, "isprime": {"p": "primeCheck"}, "factorial": {"n": "factorialCalc"}, "permcomb": {"perm": "permCalc", "comb": "combCalc"}, "modulo": {"m": "moduloCalc"}, "fibonacci": {"n": "fibonacciCalc"}, "scinotation": {"std": "sciStdToSci", "parts": "sciPartsToStd"}, "rounding": {"r": "roundingCalc"}, "sigfigs": {"s": "sigFigsCalc"}, "simplifyfrac": {"f": "simplifyFrac"}, "ratio": {"r": "ratioSimplify"}, "longdivision": {"d": "longDivision"}, "longmultiplication": {"m": "longMultiplication"}, "mixednum": {"f": "mixedNumCalc"}, "fracdec": {"todec": "fracToDec", "tofrac": "decToFrac"}, "fracpercent": {"topct": "fracToPercent", "tofrac": "percentToFrac"}, "proportion": {"p": "proportionSolve"}, "factoring": {"f": "factorQuadratic"}, "exponents": {"e": "exponentsCalc"}, "roots": {"r": "rootsCalc"}, "logarithm": {"l": "logCalc"}, "foil": {"f": "foilCalc"}, "completesquare": {"c": "completeSquare"}, "system": {"s": "systemSolve"}, "matrix": {"add": "matrix2Add", "sub": "matrix2Sub", "mul": "matrix2Mul", "det": "matrix2Det"}, "complex": {"add": "complexAdd", "sub": "complexSub", "mul": "complexMul", "div": "complexDiv"}, "circle": {"r": "circleFromRadius", "d": "circleFromDiameter", "a": "circleFromArea", "c": "circleFromCircumference"}, "sphere": {"r": "sphereCalc"}, "cylinder": {"rh": "cylinderCalc"}, "tank": {"horiz": "tankHoriz", "vert": "tankVert"}, "cone": {"rh": "coneCalc"}, "frustum": {"f": "frustumCalc"}, "pyramid": {"p": "pyramidCalc"}, "rectprism": {"p": "rectPrismCalc"}, "triprism": {"p": "triPrismCalc"}, "capsule": {"c": "capsuleCalc"}, "tube": {"t": "tubeCalc"}, "trapezoid": {"t": "trapezoidCalc"}, "parallelogram": {"p": "parallelogramCalc"}, "rhombus": {"r": "rhombusCalc"}, "regularpolygon": {"p": "regularPolygonCalc"}, "stadium": {"s": "stadiumCalc"}, "triangle": {"sss": "triangleSSS", "sas": "triangleSAS"}, "equilateral": {"e": "equilateralCalc"}, "isosceles": {"i": "isoscelesCalc"}, "distance": {"2d": "distance2D", "3d": "distance3D"}, "midpoint": {"2d": "midpoint2D", "3d": "midpoint3D"}, "stddev": {"pop": "stdDevPop", "samp": "stdDevSamp"}, "variance": {"pop": "variancePop", "samp": "varianceSamp"}, "quartiles": {"q": "quartilesCalc"}, "fivenum": {"f": "fiveNumberCalc"}, "boxplot": {"b": "boxPlotCalc"}, "stemleaf": {"s": "stemLeafCalc"}, "zscore": {"z": "zScoreCalc"}, "percentile": {"p": "percentileCalc"}, "skewkurt": {"s": "skewKurtCalc"}, "weightedavg": {"w": "weightedAvgCalc"}, "geomean": {"g": "geoMeanCalc"}, "harmonicmean": {"h": "harmonicMeanCalc"}, "probability": {"single": "probabilitySingle", "combo": "probabilityCombo"}, "binomial": {"b": "binomialCalc"}, "normaldist": {"n": "normalDistCalc"}, "molecularweight": {"mw": "molecularWeightCalc"}, "density": {"dens": "densityCalc_density", "mass": "densityCalc_mass", "vol": "densityCalc_volume"}, "molarity": {"m": "molarityCalc_m", "moles": "molarityCalc_moles", "volume": "molarityCalc_volume"}, "speeddisttime": {"speed": "speedCalc", "distance": "distanceCalc", "time": "timeFromSpeedCalc"}, "velocity": {"v": "velocityCalc"}, "acceleration": {"a": "accelerationCalc"}, "force": {"f": "forceCalc_f", "m": "forceCalc_m", "a": "forceCalc_a"}, "momentum": {"p": "momentumCalc_p", "m": "momentumCalc_m", "v": "momentumCalc_v"}, "kineticenergy": {"ke": "kineticEnergyCalc_ke", "m": "kineticEnergyCalc_m", "v": "kineticEnergyCalc_v"}, "potentialenergy": {"pe": "potentialEnergyCalc_pe", "m": "potentialEnergyCalc_m", "h": "potentialEnergyCalc_h"}, "workpower": {"work": "workCalc", "power": "powerCalc"}, "friction": {"f": "frictionCalc_f", "mu": "frictionCalc_mu", "n": "frictionCalc_n"}, "pressure": {"p": "pressureCalc_p", "f": "pressureCalc_f", "a": "pressureCalc_a"}, "idealgas": {"p": "idealGasCalc_p", "v": "idealGasCalc_v", "n": "idealGasCalc_n", "t": "idealGasCalc_t"}, "ohmslaw": {"v": "ohmsLawCalc_v", "i": "ohmsLawCalc_i", "r": "ohmsLawCalc_r"}, "datediff": {"d": "dateDiffCalc"}, "dateadd": {"d": "dateAddCalc"}, "age": {"a": "ageCalc"}, "militarytime": {"to24": "militaryTimeCalc_to24", "to12": "militaryTimeCalc_to12"}, "timezone": {"tz": "timeZoneCalc"}, "sunriseset": {"s": "sunriseSunsetCalc"}, "bmi": {"b": "bmiCalc"}, "heartrate": {"h": "heartRateCalc"}, "duedate": {"d": "dueDateCalc"}, "speedconv": {"s": "speedConvert"}, "weightconv": {"w": "weightConvert"}, "pressureconv": {"p": "pressureConvert"}, "energypower": {"energy": "energyConvert", "power": "powerConvert"}, "forceconv": {"f": "forceConvert"}, "datarate": {"storage": "dataStorageConvert", "bandwidth": "bandwidthConvert"}, "angleconv": {"a": "angleConvert"}, "fueleconomy": {"f": "fuelEconomyConvert"}, "cookingconv": {"c": "cookingConvert"}, "shoesize": {"s": "shoeSizeConvert"}, "randomnumber": {"r": "randomNumberCalc"}, "diceflip": {"dice": "diceRollCalc", "coin": "coinFlipCalc"}, "wordcount": {"w": "wordCharCountCalc"}, "battingera": {"avg": "battingAverageCalc", "era": "eraCalc"}, "lengthconv": {"s": "lengthConvert"}, "areaconv": {"s": "areaConvert"}, "volumeconv": {"s": "volumeConvert"}, "tempconv": {"s": "temperatureConvert"}, "timeconv": {"s": "timeUnitConvert"}, "cmin": {"cm": "cmToInchesCalc", "in": "inchesToCmCalc"}, "kglb": {"kg": "kgToLbCalc", "lb": "lbToKgCalc"}, "mft": {"m": "metersToFeetCalc", "ft": "feetToMetersCalc"}, "acresft": {"acre": "acresToSqftCalc", "sqft": "sqftToAcresCalc"}, "cuftcuyd": {"ft": "cuftToCuydCalc", "yd": "cuydToCuftCalc"}, "heightconv": {"ftcm": "heightFtInToCm", "cmft": "heightCmToFtIn"}, "dayofweek": {"d": "dayOfWeekCalc"}, "bizdays": {"between": "businessDaysBetween", "add": "businessDaysAdd"}, "daysuntil": {"d": "daysUntilCalc"}, "gpa": {"g": "gpaCalc"}, "finalgrade": {"f": "finalGradeCalc"}, "weightedgrade": {"g": "weightedGradeCalc"}, "namepicker": {"n": "randomNamePick"}, "rectangle": {"lw": "rectangleCalc", "al": "rectangleFromArea"}, "square": {"s": "squareCalc", "a": "squareFromArea"}, "areacalc": {"rect": "areaRect", "tri": "areaTriangle", "circle": "areaCircle", "trap": "areaTrapezoid", "para": "areaParallelogram", "ellipse": "areaEllipse"}, "cube": {"s": "cubeFromSide", "v": "cubeFromVolume"}, "annulus": {"a": "annulusCalc"}, "lawcos": {"sas": "lawCosSAS", "sss": "lawCosSSS"}, "lawsin": {"aas": "lawSinesAAS", "ssa": "lawSinesSSA"}, "trigfn": {"t": "trigFunctions"}, "sqrt": {"sq": "sqrtCalc", "cube": "cubeRootCalc", "nth": "rootsCalc"}, "pcterror": {"e": "percentErrorCalc"}, "pctdiff": {"d": "percentDiffCalc"}, "dec2frac": {"d": "decimalToFraction"}, "amort": {"a": "amortizationCalc"}, "houseafford": {"h": "houseAffordCalc"}, "pace": {"pace": "paceFromTime", "time": "timeFromPace"}, "aspect": {"ratio": "aspectRatioSimplify", "resize": "aspectRatioResize"}, "mortgagepayoff": {"m": "mortgagePayoffCalc"}, "refinance": {"r": "refinanceCalc"}, "studentloan": {"s": "studentLoanCalc"}, "snowball": {"d": "debtSnowballCalc"}, "dti": {"d": "debtToIncomeCalc"}, "creditutil": {"c": "creditUtilCalc"}, "balloon": {"b": "balloonCalc"}, "interestrate": {"i": "interestRateCalc"}, "loanterm": {"t": "loanTermCalc"}, "carlease": {"l": "carLeaseCalc"}, "carafford": {"c": "carAffordCalc"}, "heloc": {"h": "helocCalc"}, "biweekly": {"b": "biweeklyCalc"}, "loancompare": {"c": "loanCompareCalc"}, "rentvsbuy": {"r": "rentVsBuyCalc"}, "rentafford": {"income": "rentFromIncome", "rent": "incomeFromRent"}, "downpayment": {"d": "downPaymentCalc"}, "closingcosts": {"c": "closingCostsCalc"}, "pmi": {"p": "pmiCalc"}, "mortgagepoints": {"p": "mortgagePointsCalc"}, "homesale": {"h": "homeSaleCalc"}, "futurevalue": {"f": "futureValueCalc"}, "apy": {"apy": "apyFromRate", "apr": "aprFromApy"}, "continuous": {"c": "continuousCalc"}, "sinkingfund": {"s": "sinkingFundCalc"}, "k401": {"k": "k401Calc"}, "rothira": {"r": "rothIraCalc"}, "rothvstrad": {"r": "rothVsTradCalc"}, "retirement": {"r": "retirementCalc"}, "fire": {"f": "fireCalc"}, "savingsrate": {"s": "savingsRateCalc"}, "emergencyfund": {"e": "emergencyFundCalc"}, "networth": {"n": "netWorthCalc"}, "dividend": {"d": "dividendCalc"}, "stockprofit": {"s": "stockProfitCalc"}, "stockaverage": {"s": "stockAverageCalc"}, "bondyield": {"b": "bondYieldCalc"}, "irr": {"i": "irrCalc"}, "payback": {"p": "paybackCalc"}, "realrate": {"r": "realRateCalc"}, "lumpvsannuity": {"l": "lumpVsAnnuityCalc"}, "collegesavings": {"c": "collegeCalc"}, "latte": {"l": "latteCalc"}, "subscriptions": {"s": "subscriptionCalc"}, "investfee": {"f": "investFeeCalc"}, "paycheck": {"p": "paycheckCalc"}, "salary": {"annual": "salaryFromAnnual", "hourly": "salaryFromHourly"}, "overtime": {"o": "overtimeCalc"}, "raise": {"pct": "raiseFromPct", "new": "raiseFromNew"}, "bonustax": {"b": "bonusTaxCalc"}, "commission": {"comm": "commissionFlat", "tier": "commissionTiered"}, "setax": {"s": "selfEmploymentCalc"}, "freelance": {"f": "freelanceRateCalc"}, "mileage": {"m": "mileageCalc"}, "taxbracket": {"t": "taxBracketCalc"}, "capgains": {"c": "capitalGainsCalc"}, "unitprice": {"u": "unitPriceCalc"}, "vat": {"add": "vatAdd", "remove": "vatRemove"}, "billsplit": {"b": "billSplitCalc"}, "proratedrent": {"p": "proratedRentCalc"}, "budget503020": {"b": "budget503020Calc"}, "grocery": {"g": "groceryBudgetCalc"}, "wedding": {"w": "weddingBudgetCalc"}, "zerobased": {"z": "zeroBasedCalc"}, "vacation": {"v": "vacationBudgetCalc"}, "carownership": {"c": "carOwnershipCalc"}, "purchasingpower": {"p": "purchasingPowerCalc"}, "contribution": {"c": "contributionMarginCalc"}, "cogs": {"c": "cogsCalc"}, "clv": {"c": "clvCalc"}, "ddbdep": {"d": "ddbDepreciationCalc"}, "realestatedep": {"r": "realEstateDepCalc"}, "fvannuity": {"f": "fvAnnuityCalc"}, "pvannuity": {"p": "pvAnnuityCalc"}, "emi": {"e": "emiCalc"}, "equalprincipal": {"e": "equalPrincipalCalc"}, "equivrate": {"e": "equivalentRateCalc"}, "loanafford": {"l": "loanAffordCalc"}, "piti": {"p": "pitiCalc"}, "investment": {"i": "investmentCalc"}, "layaway": {"l": "layawayCalc"}, "margin": {"cp": "marginFromPrice", "cm": "priceFromMargin"}, "markdown": {"m": "markdownCalc"}, "profit": {"p": "profitCalc"}, "sellingprice": {"s": "sellingPriceCalc"}, "grosspay": {"h": "grossPayHourly", "s": "grossPaySalary"}, "timecard": {"t": "timeCardCalc"}, "liquidity": {"l": "liquidityCalc"}, "profitability": {"p": "profitabilityCalc"}, "debtratio": {"d": "debtRatioCalc"}, "stockratios": {"s": "stockRatiosCalc"}, "gst": {"add": "gstAdd", "remove": "gstRemove"}, "deferredannuity": {"d": "deferredAnnuityCalc"}, "pvflows": {"p": "pvCashFlowsCalc"}, "fvflows": {"f": "fvCashFlowsCalc"}, "cuberoot": {"x": "cubeRootCalc"}, "cubic": {"x": "cubicEquationCalc"}, "diffsq": {"ab": "diffSquaresAB", "n": "diffSquaresN"}, "dotprod": {"x": "dotProductCalc"}, "inequality": {"x": "inequalityCalc"}, "bigexp": {"x": "largeExponentCalc"}, "pcttol": {"x": "percentToleranceCalc"}, "simprad": {"x": "simplifyRadicalsCalc"}, "absval": {"x": "absoluteValueCalc"}, "absdiff": {"x": "absoluteDifferenceCalc"}, "pascal": {"x": "pascalsTriangleCalc"}, "combrep": {"x": "combWithRepCalc"}, "multifact": {"x": "multifactorialCalc"}, "circperm": {"x": "circularPermCalc"}, "commonfac": {"x": "commonFactorsCalc"}, "factors": {"x": "factorsCalc"}, "multiples": {"x": "multiplesCalc"}, "lcd": {"x": "lcdCalc"}, "euclid": {"x": "euclidCalc"}, "golden": {"x": "goldenRatioCalc"}, "dec2pct": {"x": "decimalToPercentCalc"}, "pct2dec": {"x": "percentToDecimalCalc"}, "mix2dec": {"x": "mixedToDecimalCalc"}, "mix2imp": {"x": "mixedToImproperCalc"}, "imp2mix": {"x": "improperToMixedCalc"}, "cmpfrac": {"x": "compareFractionsCalc"}, "equivfrac": {"x": "equivalentFractionsCalc"}, "ordfrac": {"x": "orderFractionsCalc"}, "expform": {"x": "expandedFormCalc"}, "placeval": {"x": "placeValueCalc"}, "roundmult": {"x": "roundToMultipleCalc"}, "longadd": {"x": "longAdditionCalc"}, "longsub": {"x": "longSubtractionCalc"}, "diamond": {"x": "diamondProblemCalc"}, "invtrig": {"x": "inverseTrigCalc"}, "sumlist": {"x": "sumListCalc"}, "hemisphere": {"h": "hemisphereCalc"}, "pyrfrustum": {"p": "frustumPyramidCalc"}, "descstats": {"d": "descriptiveStatsCalc"}, "votepct": {"v": "votePercentCalc"}, "oddsprob": {"p2o": "oddsFromProbCalc", "o2p": "probFromOddsCalc"}, "passgen": {"p": "passwordGenCalc"}, "pingen": {"p": "pinGenCalc"}, "lottogen": {"l": "lotteryGenCalc"}, "displacement": {"d": "displacementCalc"}, "elasticpe": {"e": "elasticPECalc"}, "hooke": {"f": "hookesForce", "k": "hookesConstant", "x": "hookesStretch"}, "impulse": {"f": "impulseForceCalc", "m": "impulseMomentumCalc"}, "uam": {"vat": "uamVat", "vvt": "uamVvt", "vas": "uamVas", "vva": "uamVva"}, "avgvel": {"d": "avgVelDs", "v": "avgVelVv"}, "wavelength": {"w": "wavelengthFromSpeed", "f": "frequencyFromWavelength"}, "weight": {"w": "weightCalc"}, "centripetal": {"v": "centripetalLinear", "w": "centripetalAngular"}, "dob": {"range": "dobRangeCalc", "exact": "dobExactCalc"}, "dec2time": {"d": "decimalToTimeCalc"}, "hrs2days": {"h": "hoursToDaysCalc"}, "min2hrs": {"m": "minutesToHoursCalc"}, "accelconv": {"a": "accelConvertCalc"}, "densconv": {"d": "densityConvertCalc"}, "dd2dms": {"dd": "ddToDmsCalc", "dms": "dmsToDdCalc"}, "sqft2sqm": {"a": "areaFtM"}, "f2c": {"t": "fahrenheitCelsiusCalc"}, "in2cm": {"i": "inchesCmCalc"}, "feetinch": {"as": "feetInchesAddSub", "md": "feetInchesMulDiv"}, "roadbase": {"r": "roadBaseCalc"}};
  const $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tickets=[...document.querySelectorAll('.ticket[data-tid]')];
  const used=new Set();
  const SHEET_MY=document.body.getAttribute('data-sheet-my')||'My math solutions', SHEET_KIND=document.body.getAttribute('data-sheet-kind')||'Math solutions', SHEET_FOOT=document.body.getAttribute('data-sheet-foot')||'Free math calculators with steps at CalcProject.org';

  function mode(t){ const s=t.querySelector('.mode-sel'); return s?s.value:Object.keys(FN[t.dataset.tid])[0]; }
  function showMode(t){
    const m=mode(t);
    t.querySelectorAll('.field[data-mode]').forEach(f=>{ f.style.display=(f.dataset.mode===m)?'':'none'; });
  }
  function values(t){
    const m=mode(t), v={};
    t.querySelectorAll('.field').forEach(f=>{
      if(f.dataset.mode && f.dataset.mode!==m) return;
      const el=f.querySelector('[data-f]'); if(!el) return;
      const raw=el.value.trim();
      v[el.dataset.f]=(el.tagName==='SELECT'||el.tagName==='TEXTAREA'||el.type==='text'||el.type==='date'||el.type==='time')?raw:(raw===''?NaN:Number(raw));
    });
    return v;
  }
  function solve(t){
    const fn=FN[t.dataset.tid][mode(t)], r=window.CalcMath[fn](values(t));
    const rc=t.querySelector('[data-receipt]'), st=t.querySelector('[data-steps]');
    if(r.error){
      rc.innerHTML='<div class="label">Check your numbers</div><div class="err">'+esc(r.error)+'</div>';
      st.style.display='none'; st.innerHTML=''; t._last=null; return;
    }
    const first=r.answers[0], rest=r.answers.slice(1);
    let h='<div class="label">Your answer</div><div class="total"><span>'+esc(first.label)+'</span><span class="amount">'+esc(first.value)+'</span></div>';
    rest.forEach(a=>{ h+='<div class="result-line"><span>'+esc(a.label)+'</span><span>'+esc(a.value)+'</span></div>'; });
    rc.innerHTML=h;
    st.innerHTML='<h3>Step-by-step solution</h3><ol>'+r.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
    st.style.display='block';
    t._last={inputs:inputsText(t),answers:r.answers,steps:r.steps,mode:mode(t)};
    used.add(t.id);
    if(typeof gtag==='function') gtag('event','math_solve',{calculator:t.id});
  }
  function inputsText(t){
    const m=mode(t), rows=[];
    const s=t.querySelector('.mode-sel'); if(s) rows.push(['Finding',s.options[s.selectedIndex].text]);
    t.querySelectorAll('.field').forEach(f=>{
      if(f.dataset.mode && f.dataset.mode!==m) return;
      const el=f.querySelector('[data-f]'); if(!el) return;
      const lab=f.querySelector('label').childNodes[0].textContent.trim();
      rows.push([lab, el.tagName==='SELECT'?el.options[el.selectedIndex].text:(el.value||'—')]);
    });
    return rows;
  }
  document.querySelectorAll('input[data-default="today"]').forEach(el=>{ if(!el.value){ const n=new Date(); el.value=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0'); } });
  tickets.forEach(t=>{
    showMode(t);
    const s=t.querySelector('.mode-sel'); if(s) s.addEventListener('change',()=>{ showMode(t); });
    t.querySelector('[data-solve]').addEventListener('click',()=>solve(t));
    t.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{ if(e.key==='Enter') solve(t); }));
    t.querySelector('[data-save]').addEventListener('click',()=>{ solve(t); saveOrPrint(); });
  });

  // ---- Save / print ----
  function buildSheet(){
    const sheet=$('print-sheet'); sheet.innerHTML='';
    const date=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
    const name=$('project-name').value.trim();
    const head=document.createElement('div'); head.className='ps-head';
    head.innerHTML='<div class="ps-brand"><img src="logo-header.png" alt="" onerror="this.remove()"><div><p class="ps-title">CalcProject.org</p><p class="ps-site">'+esc(name||SHEET_MY)+'</p></div></div><div class="ps-meta"><strong>'+date+'</strong>'+esc(SHEET_KIND)+'</div>';
    sheet.appendChild(head);
    if(!window._origTitle) window._origTitle=document.title;
    document.title='CalcProject.org - '+(name||SHEET_MY);
    tickets.filter(t=>used.has(t.id)&&t._last).forEach(t=>{
      const box=document.createElement('section'); box.className='ps-calc';
      const h=document.createElement('h2'); h.textContent=t.querySelector('.ticket-head h2').textContent.trim(); box.appendChild(h);
      const grid=document.createElement('div'); grid.className='ps-grid';
      const mk=(title,rows,total)=>{
        const col=document.createElement('div');
        col.innerHTML='<p class="ps-col-title">'+title+'</p>';
        const tb=document.createElement('table'), body=document.createElement('tbody'); tb.appendChild(body);
        rows.forEach((r,i)=>{ const tr=document.createElement('tr'); if(total&&i===0) tr.className='ps-buy'; const a=document.createElement('td'); a.textContent=r[0]; const b=document.createElement('td'); b.textContent=r[1]; tr.append(a,b); body.appendChild(tr); });
        col.appendChild(tb); return col;
      };
      grid.append(mk('What you entered',t._last.inputs,false), mk('Answer',t._last.answers.map(a=>[a.label,a.value]),true));
      box.appendChild(grid);
      const ol=document.createElement('ol'); ol.className='ps-steps';
      t._last.steps.forEach(s=>{ const li=document.createElement('li'); li.textContent=s; ol.appendChild(li); });
      box.appendChild(ol); sheet.appendChild(box);
    });
    const back=document.createElement('p'); back.className='ps-comeback'; back.textContent=SHEET_FOOT;
    sheet.appendChild(back);
  }
  function doPrint(){ buildSheet(); window.print(); }
  function saveOrPrint(){
    const dlg=$('save-dialog');
    $('sd-on').textContent='On your sheet: '+tickets.filter(t=>used.has(t.id)&&t._last).map(t=>t.querySelector('.ticket-head h2').textContent.trim()).join(', ');
    if(!dlg||typeof dlg.showModal!=='function'){ doPrint(); return; }
    dlg.showModal(); $('project-name').focus();
  }
  $('sd-cancel').addEventListener('click',()=>$('save-dialog').close());
  $('sd-print').addEventListener('click',()=>{ $('save-dialog').close(); doPrint(); });
  $('project-name').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); $('sd-print').click(); } });
  window.addEventListener('afterprint',()=>{ if(window._origTitle) document.title=window._origTitle; });

  // fade-in + back to top
  if('IntersectionObserver' in window){
    const obs=new IntersectionObserver(es=>{ es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('visible'); obs.unobserve(e.target); } }); },{threshold:0.15});
    document.querySelectorAll('.ticket').forEach(t=>obs.observe(t));
  } else { document.querySelectorAll('.ticket').forEach(t=>t.classList.add('visible')); }
  window.addEventListener('scroll',()=>{ const b=$('back-to-top'); if(!b) return; if(window.scrollY>400) b.classList.add('show'); else b.classList.remove('show'); });
