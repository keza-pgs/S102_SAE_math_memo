/* verif.js : correction par exécution Python (Pyodide) pour le mode "Test écrit".
   À charger APRÈS le script principal de index.html. */
(function(){
const PYURL='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';

const HELPERS=`
def test(mess, eval, res):
    print(mess, (eval == res) * 'OK' + (eval != res) * 'Try again')

def test_determine_valuations(mess, list_var, res):
    test = mess + 'Ok'
    list_testee = determine_valuations(list_var)
    for el in list_testee:
        if el not in res:
            test = mess + 'Try again'
            return test
    for el in res:
        if el not in list_testee:
            test = mess + 'Try again'
            return test
    for i in range(len(list_testee) - 1):
        if list_testee[i] in list_testee[i + 1:]:
            test = mess + 'wowowow y a du doublon là-dedans'
            return test
    return test

def test_for(mess, formu, res_for):
    res = True
    if (formu == [] and res_for != []) or (formu != [] and res_for == []):
        res = False
    for el1 in formu:
        for el2 in res_for:
            res = (set(el1) == set(el2))
            if res:
                break
        if not res:
            print(mess + 'Try again !')
            return
    for el2 in res_for:
        for el1 in formu:
            res = (set(el2) == set(el1))
            if res:
                break
        if not res:
            print(mess + 'Try again !')
            return
    res = False
    for i in range(len(formu) - 1):
        for el in formu[i + 1:]:
            if set(formu[i]) == set(el):
                print(mess + 'wowowow y a du doublon là-dedans')
                return
    print(mess + 'Ok')
`;

const HARNESS=`
import io, copy, json, contextlib
def run_harness(args_json):
    a = json.loads(args_json)
    ns = {'copy': copy}
    exec(a['helpers'], ns)
    exec(a['ref'], ns)
    ref = {k: v for k, v in ns.items() if callable(v)}
    ns['_ref'] = ref
    fn = a['fn']
    try:
        exec(a['user'], ns)
    except BaseException as e:
        return json.dumps({'fatal': type(e).__name__ + ' : ' + str(e)})
    if fn not in ns or ns[fn] is ref[fn]:
        return json.dumps({'fatal': 'La fonction ' + fn + " n'est pas définie dans ta saisie."})
    results = []
    for t in a['tests']:
        buf = io.StringIO()
        try:
            with contextlib.redirect_stdout(buf):
                exec(t, dict(ns))
            out = buf.getvalue().strip()
            ok = bool(out) and ('Try again' not in out) and ('wowowow' not in out)
            results.append({'ok': ok, 'out': out})
        except BaseException as e:
            results.append({'ok': False, 'out': type(e).__name__ + ' : ' + str(e)})
    return json.dumps({'results': results})
`;

/* ---------- Tests (repris des tests du professeur) ---------- */
const T=(fn,rows)=>rows.map(([l,c,e])=>fn+'('+JSON.stringify(l)+', '+c+', '+e+')');
const DV=(l,lv,r)=>'print(test_determine_valuations('+JSON.stringify(l)+', '+lv+', '+r+'))';
const FI='[[1, 2, 4, -5], [-1, 2, 3, -4], [-1, -2, -5], [-3, 4, 5], [-2, 3, 4, 5], [-4, 5]]';
const FS='[[2, 3, -4], [-2, -5], [-3, 4, 5], [-2, 3, 4, 5], [-4, 5]]';
const FR2='[[1, 4, -5], [-1, -5], [2, -3, 5], [2, -4], [2, 4, 5], [-1, -2], [-1, 2, -3], [-2, 4, -5], [1, -2]]';
const FR3='[[-1, -2], [-1, 2, -3, 4], [2, 3, 4], [3], [1, -4], [-1, 2], [1, 2]]';

const CORGRILLE='[9,3,2,6,1,5,4,7,8,5,8,6,2,4,7,1,9,3,1,7,4,3,8,9,2,5,6,6,9,1,8,5,4,7,3,2,7,2,5,1,6,3,9,8,4,8,4,3,7,9,2,5,6,1,3,5,9,4,2,8,6,1,7,4,6,8,5,7,1,3,2,9,2,1,7,9,3,6,8,4,5]';

const TESTS={
evaluer_clause:T('test',[
 ['cas 1','evaluer_clause([1,-2,3,-4],[True,True,False,None])','True'],
 ['cas 2','evaluer_clause([1,-2,3,-4],[False,True,False,None])','None'],
 ['cas 3','evaluer_clause([1,-2,3,-4],[None,True,False,True])','None'],
 ['cas 4','evaluer_clause([1,-3],[False,False,True])','False'],
 ['cas 5 (clause vide)','evaluer_clause([],[False,False,True])','False'],
 ['cas 6','evaluer_clause([1,2,3],[False,False,True])','True'],
 ['cas 7','evaluer_clause([1,-2,3,4],[None,True,False,True])','True'],
 ['cas 8','evaluer_clause([1,-3,-5],[False,None,True,False,True])','False']]),
evaluer_cnf:T('test',[
 ['test1','evaluer_cnf([[1,2],[2,-3,4],[-1,-2],[-1,-2,-3],[1]],[True,False,False,None])','True'],
 ['test2','evaluer_cnf([[1,2],[2,-3,4],[-1,-2],[-1,-2,-3],[1]],[None,False,False,None])','None'],
 ['test3','evaluer_cnf([[1,2],[2,-3,4],[-1,-2],[-1,-2,-3],[1]],[True,False,True,False])','False']]),
determine_valuations:[
 DV('cas 1','[True,None,False,None]','[[True, True, False, True], [True, False, False, True], [True, True, False, False], [True, False, False, False]]'),
 DV('cas 2','[None,False,True,None,True,False]','[[True, False, True, True, True, False], [False, False, True, True, True, False], [True, False, True, False, True, False], [False, False, True, False, True, False]]'),
 DV('cas 3','[False,True,True,False]','[[False, True, True, False]]'),
 DV('cas 4','[None,None,None]','[[True, True, True], [False, True, True], [True, False, True], [False, False, True], [True, True, False], [False, True, False], [True, False, False], [False, False, False]]')],
resol_sat_force_brute:T('test',[
 ['test1','resol_sat_force_brute([[1,2],[2,-3,4],[-1,-2],[-1,-2,-3],[1],[-1,2,3]],[None,None,None,None])','(True,[True, False, True, True])'],
 ['test2','resol_sat_force_brute('+FR2+',[None,None,None,None,None])','(False,[])'],
 ['test3','resol_sat_force_brute('+FR3+',[None,None,None,None])','(True,[False, True, True, False])'],
 ['test4','resol_sat_force_brute('+FR3+',[None,None,None,True])','(False,[])']]),
enlever_litt_for:T('test',[
 ['cas 1','enlever_litt_for([[1,2,4,-5],[-1,2,3,-4],[-1,-2,-5],[-3,4,5],[-2,3,4,5],[-4]],4)','[[-1, 2, 3], [-1, -2, -5], []]']]),
init_formule_simpl_for:T('test_for',[
 ['test1 ','init_formule_simpl_for([[-5, -3, 4, -1], [3], [5, -2], [-2, 1, -4], [1, -3]],[False, None, None, False, None])','[[3], [5, -2], [-3]]'],
 ['test2 ','init_formule_simpl_for([[3, 2, 1], [-1, -2, 5]],[False, True, False, True, False])','[]'],
 ['test3 ','init_formule_simpl_for([[-5, -1], [-1, -3], [4], [-4, 1], [-2, -1, 3]],[None, None, None, True, None])','[[-5, -1], [-1, -3], [1], [-2, -1, 3]]']]),
retablir_for:T('test',[
 ['cas 1','retablir_for('+FI+',[(0, True), (1, True), (2, False)])','[[-5], [4, 5], [-4, 5]]'],
 ['cas 2','retablir_for('+FI+',[(0, True), (1, True), (2, False), (3, True), (4, False)])','[[]]'],
 ['cas 3','retablir_for('+FI+',[(0, True), (1, True), (2, False), (3, False)])','[[-5], [5]]']]),
progress:T('test',[
 ['cas 1','progress([True, None, None, None, None],[(0, True)])','([True, True, None, None, None],[(0, True), (1, True)])'],
 ['cas 2','progress([True, False, False, None, None],[(0, True), (1, False), (2, False)])','([True, False, False, True, None],[(0, True), (1, False), (2, False), (3, True)])'],
 ['cas 3','progress([None, None, None, None, None],[])','([True, None, None, None, None],[(0, True)])'],
 ['cas 4','progress([False, None, None, None, None],[(0, False)])','([False, True, None, None, None],[(0, False), (1, True)])'],
 ['cas 5','progress([True, False, None, None, None],[])','([True, False, True, None, None],[(2, True)])'],
 ['cas 6','progress([True, False, False, None, None],[(2, False)])','([True, False, False, True, None],[(2, False), (3, True)])']]),
retour:T('test',[
 ['cas 1','retour([True, True, None, None, None],[(0, True), (1, True)])','([True, False, None, None, None],[(0, True), (1, False)])'],
 ['cas 2','retour([True, False, None, None, None],[(0, True), (1, False)])','([False, None, None, None, None],[(0, False)])'],
 ['cas 3','retour([True, False, False, True, None],[])','([True, False, False, True, None],[])'],
 ['cas 4','retour([True, False, False, False, False],[(0, True), (1, False), (2, False), (3, False), (4, False)])','([False, None, None, None, None],[(0, False)])'],
 ['cas 5','retour([True, True, False, True, None],[(1, True)])','([True, False, False, True, None],[(1, False)])'],
 ['cas 6','retour([True, False, False, True, None],[(1, False)])','([True, None, False, True, None],[])']]),
resol_parcours_arbre:T('test',[
 ['essai1','resol_parcours_arbre('+FR2+',[True, True, False, True, None],[(1, True)])','(False, [])'],
 ['essai2','resol_parcours_arbre([[5], [3, -5, -1, -2], [1, -2, -5], [2, -5, 1, -3], [3]],[True, False, None, False, True],[(0, True)])','(True,[True, False, True, False, True])'],
 ['essai3','resol_parcours_arbre([[-5, 2, -3, -4], [1, -5], [5, 2], [3, -2, 4], [5, -2, -1]],[False, True, False, None, None],[(1, True)])','(True,[False, True, False, True, False])'],
 ['essai4','resol_parcours_arbre([[1, 4, -5], [-1, -5], [2, -3, 5], [2, -4], [2, 4, -5], [1, 2], [-1, 2, -3], [-2, 4, -5], [1, -2]],[False, True, False, False, None],[(0,False),(1, True)])','(False, [])'],
 ['essai5','resol_parcours_arbre([[1, 4, -5], [-1, -5], [2, -3, 5], [2, -4], [2, 4, -5], [-1, -2], [-1, 2, -3], [-2, 4, -5], [1, -2]],[False, True, False, False, None],[(0,False),(1, True)])','(True, [False, False, False, False, False])']]),
progress_simpl_for:T('test',[
 ['essai1','progress_simpl_for('+FI+',[None, None, None, None, None],[])','('+FS+',[True, None, None, None, None],[(0, True)])'],
 ['essai2','progress_simpl_for([[-5], [5]],[True, True, True, False, None],[(0, True), (1, True), (2, True), (3, False)])','([[]],[True, True, True, False, True],[(0, True), (1, True), (2, True), (3, False), (4, True)])'],
 ['essai3','progress_simpl_for([[3, -4], [-3, 4, 5], [-4, 5]],[True, False, None, None, None],[(0, True), (1, False)])','([[4, 5], [-4, 5]],[True, False, True, None, None],[(0, True), (1, False), (2, True)])']]),
retour_simpl_for:T('test',[
 ['essai1','retour_simpl_for([[1, -5], [-1], [-5], [1]],[True, True, False, False, True],[(0, True), (4, True)])','([[]],[True, True, False, False, False],[(0, True), (4, False)])'],
 ['essai2','retour_simpl_for([[3,4], [-3]],[False, True, True, None, None],[(2, True)])','([[4]],[False, True, False, None, None],[(2, False)])'],
 ['essai3','retour_simpl_for([[1, -5, -4], [4, -1,2], [-5, 4], [1, 4,-2], [-4, 5]],[True, False, False, False, None],[(0, True),(1,False),(3, False)])','([[-5, -4], [-5, 4], [4, -2], [-4, 5]], [False, None, False, None, None], [(0, False)])'],
 ['essai4','retour_simpl_for([[5, -3], [-5, 3]],[False, True, True, False, False],[(2, True),(4,False)])','([[-5]],[False, True, False, False, None],[(2, False)])']]),
progress_simpl_for_dpll:T('test',[
 ['essai1','progress_simpl_for_dpll([[-5], [4, 5], [-4, 5]],[True, True, False, None, None],[(0, True), (1, True), (2, False)],[])','([[4], [-4]],[True, True, False, None, False],[(0, True), (1, True), (2, False), (4, False)],[4])'],
 ['essai2','progress_simpl_for_dpll([[-5,4], [2,4, 5], [-2, 5]],[True, None, None, None, None],[(0, True)],[0])','([[-2,5]],[True, None, None, True, None],[(0, True),(3, True)],[0,3])'],
 ['essai3','progress_simpl_for_dpll('+FI+',[None,None,None,None,None],[],[])','('+FS+', [True, None, None, None, None], [(0, True)], [])']]),
retour_simpl_for_dpll:T('test',[
 ['essai1','retour_simpl_for_dpll('+FI+',[True, True, False, True, False],[(0, True), (1, True), (2, False), (4, False), (3, True)],[4, 3])','([[3, -4], [-3, 4, 5], [-4, 5]], [True, False, None, None, None], [(0, True), (1, False)], [])'],
 ['essai2','retour_simpl_for_dpll('+FI+',[True, True, True, True, False],[(0, True), (1, True), (2, True), (3, True), (4, False)],[])','([[-5], [5]], [True, True, True, False, None], [(0, True), (1, True), (2, True), (3, False)], [])'],
 ['essai3','retour_simpl_for_dpll([[1], [-2], [-1], [-4,-2]],[True, None, False, None, True],[(0, True)],[0])','([[1], [-2], [-1], [-4, -2]], [None, None, False, None, True], [], [])']]),
resol_parcours_arbre_simpl_for:T('test',[
 ['essai1','resol_parcours_arbre_simpl_for('+FI+','+FS+',[True, None, None, None, None],[(0, True)])','(True, [True, False, True, True, True])'],
 ['essai2','resol_parcours_arbre_simpl_for([[5], [3, -5, -1], [1, -5], [3]],[[5], [-5]],[False, True, True, False, None],[(0,False),(2, True),(3,False)])','(False, [])'],
 ['essai3','resol_parcours_arbre_simpl_for([[-5, 2, -3, -4], [-5], [5, 2], [3, -2, 4]],[[-5], [4]],[False, True, False, None, None],[(1, True),(2,False)])','(True, [False, True, False, True, False])']]),
resol_parcours_arbre_simpl_for_dpll:T('test',[
 ['essai1','resol_parcours_arbre_simpl_for_dpll('+FI+','+FS+',[True, None, None, None, None],[(0, True)],[])','(True, [True, False, True, None, True])'],
 ['essai2','resol_parcours_arbre_simpl_for_dpll('+FI+',[[3, -4]],[True, False, None, None, True],[(0, True), (1, False), (4, True)],[4])','(True, [True, False, True, None, True])'],
 ['essai3','resol_parcours_arbre_simpl_for_dpll([[-5, 2, -3, -4], [1, -5], [5, 2], [3, -2, 4], [5, -2, -1]],[[2], [-2, 4]],[False, None, False, None, False],[(4, False)],[4])','(True, [False, True, False, True, False])'],
 ['essai4','resol_parcours_arbre_simpl_for_dpll([[5], [3, -5, -1, -2], [1, 2, -5], [2, -5, -1, -3], [3],[-3,-2]],[[3, -1, -2], [1, 2], [2, -1, -3], [3],[-3,-2]],[None, None, None, False, True],[(4, True)],[4])','(False, [])']]),
for_conj_sudoku:T('test_for',[
 ['n=1 ','for_conj_sudoku(1)','[[1]]'],
 ['n=2 ','for_conj_sudoku(2)',"_ref['for_conj_sudoku'](2)"]]),
init_list_var:T('test',[
 ['grille 4x4 (n=2)','init_list_var([0, 1, 0, 0, 4, 2, 0, 0, 0, 0, 2, 0, 0, 3, 0, 0],2)','[None, None, None, None, True, False, False, False, None, None, None, None, None, None, None, None, False, False, False, True, False, True, False, False, None, None, None, None, None, None, None, None, None, None, None, None, None, None, None, None, False, True, False, False, None, None, None, None, None, None, None, None, False, False, True, False, None, None, None, None, None, None, None, None]']]),
creer_grille_init:T('test',[
 ['sudoku 9x9','creer_grille_init([[1,3,2],[1,6,5],[2,5,4],[2,8,9],[2,9,3],[3,2,7],[3,9,6],[4,3,1],[4,4,8],[4,8,3],[5,1,7],[5,2,2],[5,5,6],[5,8,8],[5,9,4],[6,2,4],[6,6,2],[6,7,5],[7,1,3],[7,8,1],[8,1,4],[8,2,6],[8,5,7],[9,4,9],[9,7,8]],3)','[0, 0, 2, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 9, 3, 0, 7, 0, 0, 0, 0, 0, 0, 6, 0, 0, 1, 8, 0, 0, 0, 3, 0, 7, 2, 0, 0, 6, 0, 0, 8, 4, 0, 4, 0, 0, 0, 2, 5, 0, 0, 3, 0, 0, 0, 0, 0, 0, 1, 0, 4, 6, 0, 0, 7, 0, 0, 0, 0, 0, 0, 0, 9, 0, 0, 8, 0, 0]']]),
creer_grille_final:[
 'cor = '+CORGRILLE+'\nlv = [False] * 729\nfor k, v in enumerate(cor):\n    lv[k * 9 + v - 1] = True\ntest("sudoku 9x9", creer_grille_final(lv, 3), cor)',
 'test("petit cas n=2", creer_grille_final([False,False,True,False] + [False]*60, 2), [3] + [0]*15)']
};

/* ---------- Pyodide ---------- */
let pyP=null;
function getPy(){
  if(!pyP)pyP=new Promise((ok,ko)=>{
    const s=document.createElement('script');s.src=PYURL;
    s.onload=async()=>{try{const py=await loadPyodide();py.runPython(HARNESS);ok(py)}catch(e){pyP=null;ko(e)}};
    s.onerror=()=>{pyP=null;ko(new Error('Impossible de charger Pyodide (connexion ?)'))};
    document.head.appendChild(s);
  });
  return pyP;
}
document.addEventListener('click',e=>{if(e.target.closest('[data-m="test"]'))getPy().catch(()=>{})});

/* ---------- Thème, couleur d'accent, coloration syntaxique ---------- */
const UIK='sae102_ui';
const UI={theme:null,accent:null,syn:true};
try{Object.assign(UI,JSON.parse(localStorage.getItem(UIK)||'{}'))}catch(e){}
const saveUI=()=>{try{localStorage.setItem(UIK,JSON.stringify(UI))}catch(e){}};
let SYN=!!UI.syn;

const st=document.createElement('style');
st.textContent=`
:root{--c-kw:#af00db;--c-decl:#0000ff;--c-fn:#795e26;--c-num:#098658;--c-str:#a31515;--c-cm:#008000;--c-var:#001080;--c-bi:#267f99}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--c-kw:#c586c0;--c-decl:#569cd6;--c-fn:#dcdcaa;--c-num:#b5cea8;--c-str:#ce9178;--c-cm:#6a9955;--c-var:#9cdcfe;--c-bi:#4ec9b0}}
:root[data-theme="dark"]{--c-kw:#c586c0;--c-decl:#569cd6;--c-fn:#dcdcaa;--c-num:#b5cea8;--c-str:#ce9178;--c-cm:#6a9955;--c-var:#9cdcfe;--c-bi:#4ec9b0}
.tk-kw{color:var(--c-kw)}.tk-decl{color:var(--c-decl)}.tk-fn{color:var(--c-fn)}.tk-num{color:var(--c-num)}
.tk-err{color:#ef4444;background:rgba(239,68,68,.22);border-radius:2px}
.tk-str{color:var(--c-str)}.tk-cm{color:var(--c-cm);font-style:italic}.tk-var{color:var(--c-var)}.tk-bi{color:var(--c-bi)}
.hlw{position:relative;background:var(--bg);border:1px solid var(--bd);border-radius:8px}
.hlw pre.hl{position:absolute;inset:0;margin:0;padding:8px;overflow:hidden;pointer-events:none;box-sizing:border-box;color:var(--tx);font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;tab-size:4;white-space:pre}
.hlw textarea{display:block;position:relative;background:transparent;color:transparent;-webkit-text-fill-color:transparent;caret-color:var(--tx);border:0;border-radius:8px;white-space:pre;overflow:auto;resize:vertical}
.hlw textarea::selection{background:rgba(100,140,255,.35)}
button.on,.pt{color:var(--act,#fff)!important}
body{padding-bottom:72px}
#uidock{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:50;display:flex;flex-direction:column;align-items:flex-end;gap:8px}
#uibox{display:none;flex-direction:column;gap:8px;background:var(--card);border:1px solid var(--bd);border-radius:10px;padding:10px;box-shadow:0 4px 16px rgba(0,0,0,.25)}
#uibox.show{display:flex}
#uiopen{box-shadow:0 2px 8px rgba(0,0,0,.25)}
.sg:empty{display:none}.sg{margin-top:6px}
.sgi{padding:4px 8px;margin-bottom:3px;border:1px solid var(--bd);border-radius:6px;background:var(--card);font:13px/1.4 ui-monospace,Menlo,Consolas,monospace;color:var(--mu);cursor:pointer;word-break:break-all}
.sgi b{color:var(--tx);font-weight:600}
.sgi.on{border-color:var(--ac)}
.sgh{font-size:12px;color:var(--mu);margin-top:2px}
`;
document.head.appendChild(st);

const KWC=new Set('if elif else for while return in not and or is break continue import from as pass try except finally raise with yield assert del global nonlocal'.split(' '));
const KWD=new Set('def class lambda None True False'.split(' '));
const BIN=new Set('range len abs print set list dict tuple sorted sum min max enumerate zip int str float bool map filter any all isinstance reversed'.split(' '));
function hlPy(code){
  const re=/(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|([\s\S])/g;
  const parts=[],raw=[],stack=[],PAIR={')':'(',']':'[','}':'{'};
  const add=(h,r)=>{parts.push(h);raw.push(r)};
  let m,prev='';
  while((m=re.exec(code))){
    const t=m[0];
    if(m[1])add('<span class="tk-cm">'+esc(t)+'</span>',t);
    else if(m[2])add('<span class="tk-str">'+esc(t)+'</span>',t);
    else if(m[3])add('<span class="tk-num">'+esc(t)+'</span>',t);
    else if(m[4]){
      let c;
      if(KWC.has(t))c='kw';
      else if(KWD.has(t))c='decl';
      else if(prev==='def'||code[re.lastIndex]==='(')c=BIN.has(t)?'bi':'fn';
      else if(BIN.has(t))c='bi';
      else c='var';
      add('<span class="tk-'+c+'">'+esc(t)+'</span>',t);prev=t;
    }else{
      if(t==='('||t==='['||t==='{'){stack.push(parts.length);add(esc(t),t)}
      else if(t===')'||t===']'||t==='}'){
        if(stack.length&&raw[stack[stack.length-1]]===PAIR[t]){stack.pop();add(esc(t),t)}
        else add('<span class="tk-err">'+esc(t)+'</span>',t);
      }else add(esc(t),t);
      if(!/\s/.test(t))prev=t;
    }
  }
  stack.forEach(i=>{parts[i]='<span class="tk-err">'+esc(raw[i])+'</span>'});
  return parts.join('');
}

/* colore le code affiché en modes Étude / Rappel et les exemples de test */
function paint(){
  if(!SYN)return;
  if(mode==='etude'||mode==='rappel')
    document.querySelectorAll('#app .body > pre').forEach(p=>{p.innerHTML=hlPy(p.textContent)});
  document.querySelectorAll('#app .doc pre:nth-of-type(2)').forEach(p=>{p.innerHTML=hlPy(p.textContent)});
}
const _render=window.render;
window.render=function(){_render();paint()};

/* calque coloré synchronisé avec la zone de saisie */
function syncHl(ta){
  const p=ta.previousElementSibling;
  if(p&&p.classList.contains('hl')){p.innerHTML=hlPy(ta.value)+'\n ';p.scrollTop=ta.scrollTop;p.scrollLeft=ta.scrollLeft}
}
document.addEventListener('input',e=>{if(SYN&&e.target.dataset&&e.target.dataset.ta)syncHl(e.target)});
document.addEventListener('keydown',e=>{if(SYN&&e.key==='Tab'&&e.target.dataset&&e.target.dataset.ta)syncHl(e.target)});
document.addEventListener('scroll',e=>{
  const t=e.target;
  if(t&&t.dataset&&t.dataset.ta){const p=t.previousElementSibling;if(p&&p.classList.contains('hl')){p.scrollTop=t.scrollTop;p.scrollLeft=t.scrollLeft}}
},true);

/* panneau flottant en bas à droite */
const bTheme=document.createElement('button');
const bSyn=document.createElement('button');
const lab=document.createElement('label');
lab.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;color:var(--mu)';
lab.innerHTML=`Couleur d'accent <input type="color" style="width:34px;height:30px;padding:0;border:1px solid var(--bd);border-radius:6px;background:none;cursor:pointer">`;
const acc=lab.querySelector('input');
const bRes=document.createElement('button');bRes.textContent='Couleur par défaut';
const box=document.createElement('div');box.id='uibox';
[bTheme,bSyn,lab,bRes].forEach(el=>box.appendChild(el));
const bOpen=document.createElement('button');bOpen.id='uiopen';bOpen.textContent='Réglages';
const dock=document.createElement('div');dock.id='uidock';
dock.append(box,bOpen);
document.body.appendChild(dock);
bOpen.onclick=()=>box.classList.toggle('show');

function setFav(){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1f1f1f"/><path fill="#fff" d="M33 44C17 46 7 35 5 11C11 18 15 18 20 17C17 22 19 25 23 25C20 29 23 32 28 32Z"/><path fill="#fff" stroke="#1f1f1f" stroke-width="1.5" stroke-linejoin="round" d="M20 58C24 47 26 39 28 31L30 19L34 10L37 19C42 20 47 24 50 31C52 36 54 41 54 45C54 47 52 48 50 48L46 47C43 46 41 44 39 42C38 47 37 51 41 58Z"/></svg>';
  let l=document.querySelector('link[rel="icon"]');
  if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l)}
  l.type='image/svg+xml';
  l.href='data:image/svg+xml,'+encodeURIComponent(svg);
}
setFav();
const effTheme=()=>document.documentElement.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
function applyUI(){
  const r=document.documentElement;
  if(UI.theme)r.setAttribute('data-theme',UI.theme);else r.removeAttribute('data-theme');
  if(UI.accent){
    r.style.setProperty('--ac',UI.accent);
    const h=UI.accent.replace('#','');
    const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16));
    r.style.setProperty('--act',(0.299*v[0]+0.587*v[1]+0.114*v[2])/255>0.62?'#111':'#fff');
  }else{r.style.removeProperty('--ac');r.style.removeProperty('--act')}
  bTheme.textContent=effTheme()==='dark'?'Passer en clair':'Passer en sombre';
  bSyn.textContent='Couleurs code : '+(SYN?'on':'off');
  bSyn.classList.toggle('on',SYN);
  const cur=UI.accent||getComputedStyle(r).getPropertyValue('--ac').trim();
  acc.value=/^#[0-9a-f]{6}$/i.test(cur)?cur:'#c2410c';
}
bTheme.onclick=()=>{UI.theme=effTheme()==='dark'?'light':'dark';saveUI();applyUI()};
bSyn.onclick=()=>{SYN=!SYN;UI.syn=SYN;saveUI();applyUI();render()};
acc.oninput=()=>{UI.accent=acc.value;saveUI();applyUI()};
bRes.onclick=()=>{UI.accent=null;saveUI();applyUI()};
applyUI();

/* aides à la frappe : indentation auto, fermeture auto des ( [ { " ', retour arrière par blocs de 4 espaces */
const CLOSE={'(':')','[':']','{':'}','"':'"',"'":"'"};
const insTxt=(t,txt)=>{
  const s=t.selectionStart,e=t.selectionEnd;
  if(!document.execCommand('insertText',false,txt)){
    t.setRangeText(txt,s,e,'end');
    t.dispatchEvent(new Event('input',{bubbles:true}));
  }
};
const delTxt=(t,a,b)=>{
  t.setSelectionRange(a,b);
  if(!document.execCommand('delete')){
    t.setRangeText('',a,b,'end');
    t.dispatchEvent(new Event('input',{bubbles:true}));
  }
};
document.addEventListener('beforeinput',e=>{
  const t=e.target;
  if(!t||!t.dataset||!t.dataset.ta||e.isComposing)return;
  const s=t.selectionStart,en=t.selectionEnd,v=t.value,it=e.inputType;
  const prevCh=v[s-1]||'',nextCh=v[s]||'';
  if(it==='insertLineBreak'||it==='insertParagraph'){
    e.preventDefault();
    const ls=s?v.lastIndexOf('\n',s-1)+1:0;
    const line=v.slice(ls,s);
    let ind=line.match(/^[ \t]*/)[0].replace(/\t/g,'    ');
    if(/:\s*$/.test(line.replace(/#.*$/,'')))ind+='    ';
    insTxt(t,'\n'+ind);
  }else if(it==='deleteContentBackward'&&s===en&&s>0){
    const ls=v.lastIndexOf('\n',s-1)+1;
    const before=v.slice(ls,s);
    if(/^ +$/.test(before)){e.preventDefault();delTxt(t,s-(before.length%4||4),s)}
    else if(CLOSE[prevCh]&&CLOSE[prevCh]===nextCh){e.preventDefault();delTxt(t,s-1,s+1)}
  }else if(it==='insertText'&&e.data&&e.data.length===1&&s===en){
    const c=e.data;
    if(')]}"\''.includes(c)&&nextCh===c){e.preventDefault();t.setSelectionRange(s+1,s+1)}
    else if(CLOSE[c]&&(nextCh===''||/[\s)\]},:;]/.test(nextCh))&&!('"\''.includes(c)&&/\w/.test(prevCh))){
      e.preventDefault();insTxt(t,c+CLOSE[c]);t.setSelectionRange(s+1,s+1);
    }
  }
});

/* ---------- Complétion : Tab écrit l'appel des fonctions précédentes ---------- */
const SG={items:[],idx:0,ta:null};
const BUILT='return range len abs enumerate sorted set list copy continue break None True False'.split(' ');
const METH='append copy deepcopy pop remove add extend insert'.split(' ');
const sgHost=ta=>{const b=ta.closest('.body');return b&&b.querySelector('.sg')};
function sgList(ta){
  const name=ta.dataset.ta,v=ta.value,s=ta.selectionStart;
  if(s!==ta.selectionEnd)return[];
  const before=v.slice(0,s),m=before.match(/[A-Za-z_]\w*$/);
  if(!m||m[0].length<2||/\w/.test(v[s]||''))return[];
  const word=m[0],low=word.toLowerCase();
  const line=before.slice(before.lastIndexOf('\n')+1);
  if(line.includes('#')||/^\s*def\s/.test(line))return[];
  if(before[before.length-word.length-1]==='.')
    return METH.filter(w=>w.startsWith(low)&&w!==word).slice(0,6).map(w=>({label:w,sig:'',ins:w}));
  const all=D.flatMap(g=>g.f),i=all.findIndex(x=>x.n===name);
  const sigs=all.slice(0,i+1).map(f=>{const mm=f.c.match(/^def\s+(\w+)\((.*)\):/);return mm?{n:mm[1],p:mm[2]}:null}).filter(Boolean);
  const fns=sigs.filter(x=>x.n.toLowerCase().startsWith(low)&&!(x.n===word&&v[s]==='('))
    .map(x=>({label:x.n,sig:'('+x.p+')',ins:x.n+'('+x.p+')'}));
  const names=new Set(sigs.map(x=>x.n));
  const cur=sigs[sigs.length-1];
  const params=cur?cur.p.split(',').map(x=>x.trim()).filter(Boolean):[];
  const words=v.match(/[A-Za-z_]\w{2,}/g)||[];
  const others=[...params,...words,...BUILT]
    .filter((w,k,a)=>a.indexOf(w)===k&&!names.has(w)&&w!==word&&w.toLowerCase().startsWith(low))
    .map(w=>({label:w,sig:'',ins:w}));
  return fns.concat(others).slice(0,6);
}
function sgRender(ta){
  const host=sgHost(ta);if(!host)return;
  SG.ta=ta;SG.items=sgList(ta);
  if(SG.idx>=SG.items.length)SG.idx=0;
  host.innerHTML=SG.items.length
    ?SG.items.map((it,k)=>'<div class="sgi'+(k===SG.idx?' on':'')+'" data-sg="'+k+'"><b>'+esc(it.label)+'</b>'+esc(it.sig)+'</div>').join('')+'<div class="sgh">Tab ou toucher : compléter · flèches : choisir · Échap : fermer</div>'
    :'';
}
function sgAccept(ta,k){
  const it=SG.items[k];if(!it)return;
  ta.focus();
  const s=ta.selectionStart,m=ta.value.slice(0,s).match(/[A-Za-z_]\w*$/);
  if(!m)return;
  ta.setSelectionRange(s-m[0].length,s);
  insTxt(ta,it.ins);
}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.ta){SG.idx=0;sgRender(t)}});
document.addEventListener('click',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.ta)sgRender(t);
  const it=t.closest&&t.closest('.sgi');
  if(it&&SG.ta&&document.contains(SG.ta))sgAccept(SG.ta,+it.dataset.sg);
});
document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('.sgi'))e.preventDefault()});
document.addEventListener('keyup',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.ta&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key))sgRender(t);
});
document.addEventListener('keydown',e=>{
  const t=e.target;
  if(!t||!t.dataset||!t.dataset.ta||SG.ta!==t||!SG.items.length)return;
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();e.stopPropagation();sgAccept(t,SG.idx)}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    SG.idx=(SG.idx+(e.key==='ArrowDown'?1:-1)+SG.items.length)%SG.items.length;
    sgRender(t);
  }else if(e.key==='Escape'){SG.items=[];const h=sgHost(t);if(h)h.innerHTML=''}
},true);

/* ---------- Surcharge de grade() et testBody() ---------- */
window.grade=async function(n){
  res[n]={loading:true};render();
  try{
    const py=await getPy();
    const ref=D.flatMap(g=>g.f).map(x=>x.c).join('\n\n');
    py.globals.set('ARGS_JSON',JSON.stringify({helpers:HELPERS,ref:ref,user:typed[n]||'',fn:n,tests:TESTS[n]||[]}));
    const r=JSON.parse(py.runPython('run_harness(ARGS_JSON)'));
    if(r.fatal)res[n]={fatal:r.fatal};
    else{
      res[n]={items:r.results};
      if(r.results.length&&r.results.every(x=>x.ok)){done[n]=true;save()}
    }
  }catch(err){res[n]={fatal:String(err.message||err)}}
  render();
};

window.testBody=function(f){
  const r=res[f.n];
  if(typed[f.n]===undefined)typed[f.n]=f.c.split('\n')[0]+'\n    ';
  const ta='<textarea data-ta="'+f.n+'" spellcheck="false" wrap="off" placeholder="Écris '+f.n+' de mémoire (Tab = 4 espaces)">'+esc(typed[f.n]||'')+'</textarea>';
  let h=(SYN?'<div class="hlw"><pre class="hl" aria-hidden="true">'+hlPy(typed[f.n]||'')+'\n </pre>'+ta+'</div>':ta)+'<div class="sg"></div>';
  h+='<div class="act"><button data-c="'+f.n+'">Corriger</button><button data-x="'+f.n+'">Effacer</button></div>';
  if(r){
    if(r.loading)h+='<p class="sub">Exécution des tests (le premier lancement charge Python, quelques secondes)…</p>';
    else if(r.fatal)h+='<p><b>Erreur :</b></p><pre>'+esc(r.fatal)+'</pre>';
    else{
      const ok=r.items.filter(x=>x.ok).length;
      h+='<p><b>'+ok+' / '+r.items.length+'</b> tests passés'+(ok===r.items.length?' : fonction maîtrisée ✓':'')+'</p>';
      h+='<pre>'+r.items.map(it=>'<span class="'+(it.ok?'ok':'ko')+'">'+esc(it.out||'(aucune sortie)')+'</span>').join('')+'</pre>';
    }
  }
  return h;
};
render();
})();
