
import numpy as np
import copy
import time

# TROIS PETITES FONCTIONS DE TEST UTILISEES PLUS BAS #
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


# A VOUS DE JOUER #
def evaluer_clause(clause, list_var):
    avoir_none = False
    for i in range(len(clause)):
        element = abs(clause[i]) - 1
        if (clause[i] > 0 and list_var[element] == True) or (clause[i] < 0 and list_var[element] == False):
            return True
        elif list_var[element] is None:
            avoir_none = True
    return None if avoir_none else False


def evaluer_cnf(formule, list_var):
    liste = []
    for i in range(len(formule)):
        liste.append(evaluer_clause(formule[i], list_var))
    if False in liste:
        return False
    elif None in liste:
        return None
    else:
        return True


def determine_valuations(list_var):
    if None not in list_var:
        return [list_var]
    index = 0
    for i in range(len(list_var)):
        if list_var[i] is None:
            index = i
            break
    liste_vrai = list_var.copy()
    liste_faux = list_var.copy()
    liste_vrai[index] = True
    liste_faux[index] = False
    return determine_valuations(liste_vrai) + determine_valuations(liste_faux)


def resol_sat_force_brute(formule, list_var):
    list_test = determine_valuations(list_var)
    for liste in list_test:
        if evaluer_cnf(formule, liste) == True:
            return True, liste
    return False, []


def enlever_litt_for(formule, litteral):
    nouvelle_formule = []
    for clause in formule:
        if litteral in clause:
            continue
        nouvelle_clause = [x for x in clause if x != -litteral]
        nouvelle_formule.append(nouvelle_clause)
    return nouvelle_formule


def init_formule_simpl_for(formule_init, list_var):
    form = copy.deepcopy(formule_init)
    for i, val in enumerate(list_var):
        if val is not None:
            litt = (i + 1) if val else -(i + 1)
            form = enlever_litt_for(form, litt)
    return form


def retablir_for(formule_init, list_chgmts):
    form = copy.deepcopy(formule_init)
    for idx, val in list_chgmts:
        litt = (idx + 1) if val else -(idx + 1)
        form = enlever_litt_for(form, litt)
    return form


def progress(list_var, list_chgmts):
    new_var = list_var.copy()
    new_chgmts = list_chgmts.copy()
    for i in range(len(new_var)):
        if new_var[i] is None:
            new_var[i] = True
            new_chgmts.append((i, True))
            break
    return new_var, new_chgmts


def progress_simpl_for(formule, list_var, list_chgmts):
    new_var = list_var.copy()
    new_chgmts = list_chgmts.copy()
    new_form = copy.deepcopy(formule)
    for i in range(len(new_var)):
        if new_var[i] is None:
            new_var[i] = True
            new_chgmts.append((i, True))
            new_form = enlever_litt_for(new_form, i + 1)
            break
    return new_form, new_var, new_chgmts


def progress_simpl_for_dpll(formule, list_var, list_chgmts, list_sans_retour):
    new_var = list_var.copy()
    new_chgmts = list_chgmts.copy()
    new_sans_retour = list_sans_retour.copy()
    new_form = copy.deepcopy(formule)

    for clause in new_form:
        if len(clause) == 1:
            litt = clause[0]
            idx = abs(litt) - 1
            val = (litt > 0)
            new_var[idx] = val
            new_chgmts.append((idx, val))
            new_sans_retour.append(idx)
            new_form = enlever_litt_for(new_form, litt)
            return new_form, new_var, new_chgmts, new_sans_retour

    litteraux_presents = set()
    for clause in new_form:
        for litt in clause:
            litteraux_presents.add(litt)

    for litt in sorted(list(litteraux_presents), key=lambda x: abs(x)):
        if -litt not in litteraux_presents:
            idx = abs(litt) - 1
            val = (litt > 0)
            new_var[idx] = val
            new_chgmts.append((idx, val))
            new_sans_retour.append(idx)
            new_form = enlever_litt_for(new_form, litt)
            return new_form, new_var, new_chgmts, new_sans_retour

    for i in range(len(new_var)):
        if new_var[i] is None:
            new_var[i] = True
            new_chgmts.append((i, True))
            new_form = enlever_litt_for(new_form, i + 1)
            break

    return new_form, new_var, new_chgmts, new_sans_retour


def retour(list_var, list_chgmts):
    new_var = list_var.copy()
    new_chgmts = list_chgmts.copy()
    while len(new_chgmts) > 0:
        idx, val = new_chgmts.pop()
        if val == True:
            new_var[idx] = False
            new_chgmts.append((idx, False))
            return new_var, new_chgmts
        else:
            new_var[idx] = None
    return new_var, new_chgmts


def retour_simpl_for(formule_init, list_var, list_chgmts):
    new_var, new_chgmts = retour(list_var, list_chgmts)
    new_form = init_formule_simpl_for(formule_init, new_var)
    return new_form, new_var, new_chgmts


def retour_simpl_for_dpll(formule_init, list_var, list_chgmts, list_sans_retour):
    new_var = list_var.copy()
    new_chgmts = list_chgmts.copy()
    new_sans_retour = list_sans_retour.copy()

    while len(new_chgmts) > 0:
        idx, val = new_chgmts.pop()
        if idx in new_sans_retour:
            new_sans_retour.remove(idx)
            new_var[idx] = None
        elif val == True:
            new_var[idx] = False
            new_chgmts.append((idx, False))
            new_form = init_formule_simpl_for(formule_init, new_var)
            return new_form, new_var, new_chgmts, new_sans_retour
        else:
            new_var[idx] = None

    new_form = init_formule_simpl_for(formule_init, new_var)
    return new_form, new_var, new_chgmts, new_sans_retour


def resol_parcours_arbre(formule_init, list_var, list_chgmts):
    eval_f = evaluer_cnf(formule_init, list_var)
    if eval_f == True:
        return True, list_var
    elif eval_f is None:
        new_var, new_chgmts = progress(list_var, list_chgmts)
        return resol_parcours_arbre(formule_init, new_var, new_chgmts)
    else:
        new_var, new_chgmts = retour(list_var, list_chgmts)
        if new_chgmts == []:
            return False, []
        return resol_parcours_arbre(formule_init, new_var, new_chgmts)


def resol_parcours_arbre_simpl_for(formule_init, formule, list_var, list_chgmts):
    if list_chgmts == []:
        if [] in formule:
            return False, []
        if formule == []:
            return True, list_var
        form, list_var_init, list_chgmts_init = progress_simpl_for(formule, list_var, [])
        return resol_parcours_arbre_simpl_for(formule_init, form, list_var_init, list_chgmts_init)

    if formule == []:
        return True, list_var
    elif [] in formule:
        new_form, new_var, new_chgmts = retour_simpl_for(formule_init, list_var, list_chgmts)
        if new_chgmts == []:
            return False, []
        return resol_parcours_arbre_simpl_for(formule_init, new_form, new_var, new_chgmts)
    else:
        new_form, new_var, new_chgmts = progress_simpl_for(formule, list_var, list_chgmts)
        return resol_parcours_arbre_simpl_for(formule_init, new_form, new_var, new_chgmts)


def resol_parcours_arbre_simpl_for_dpll(formule_init, formule, list_var, list_chgmts, list_sans_retour):
    if list_chgmts == []:
        if [] in formule:
            return False, []
        if formule == []:
            return True, list_var
        form, list_var_init, list_chgmts_init, list_sans_retour_init = progress_simpl_for_dpll(formule, list_var, [], [])
        return resol_parcours_arbre_simpl_for_dpll(formule_init, form, list_var_init, list_chgmts_init, list_sans_retour_init)

    if formule == []:
        return True, list_var
    elif [] in formule:
        new_form, new_var, new_chgmts, new_sans_retour = retour_simpl_for_dpll(formule_init, list_var, list_chgmts, list_sans_retour)
        if new_chgmts == []:
            return False, []
        return resol_parcours_arbre_simpl_for_dpll(formule_init, new_form, new_var, new_chgmts, new_sans_retour)
    else:
        new_form, new_var, new_chgmts, new_sans_retour = progress_simpl_for_dpll(formule, list_var, list_chgmts, list_sans_retour)
        return resol_parcours_arbre_simpl_for_dpll(formule_init, new_form, new_var, new_chgmts, new_sans_retour)


def creer_grille_init(list_grille, n):
    N = n * n
    grille = [0] * (N * N)
    for ligne, col, val in list_grille:
        grille[(ligne - 1) * N + (col - 1)] = val
    return grille


def creer_grille_final(list_var, n):
    N = n * n
    grille = [0] * (N * N)
    for idx_case in range(N * N):
        for v in range(1, N + 1):
            if list_var[idx_case * N + (v - 1)] == True:
                grille[idx_case] = v
                break
    return grille


def afficher_grille(grille, n):
    N = n * n
    print(np.array(grille).reshape((N, N)))


def for_conj_sudoku(n):
    N = n * n
    clauses_set = set()
    clauses = []

    def var_num(i, j, v):
        return (i * N + j) * N + v

    def add_clause(c):
        fs = frozenset(c)
        if fs not in clauses_set:
            clauses_set.add(fs)
            clauses.append(c)

    for i in range(N):
        for v in range(1, N + 1):
            add_clause([var_num(i, j, v) for j in range(N)])
            for j1 in range(N):
                for j2 in range(j1 + 1, N):
                    add_clause([-var_num(i, j1, v), -var_num(i, j2, v)])

    for j in range(N):
        for v in range(1, N + 1):
            add_clause([var_num(i, j, v) for i in range(N)])
            for i1 in range(N):
                for i2 in range(i1 + 1, N):
                    add_clause([-var_num(i1, j, v), -var_num(i2, j, v)])

    for bi in range(n):
        for bj in range(n):
            cases_region = [(bi * n + di, bj * n + dj) for di in range(n) for dj in range(n)]
            for v in range(1, N + 1):
                add_clause([var_num(i, j, v) for i, j in cases_region])
                for idx1 in range(len(cases_region)):
                    for idx2 in range(idx1 + 1, len(cases_region)):
                        i1, j1 = cases_region[idx1]
                        i2, j2 = cases_region[idx2]
                        add_clause([-var_num(i1, j1, v), -var_num(i2, j2, v)])

    for i in range(N):
        for j in range(N):
            for v1 in range(1, N + 1):
                for v2 in range(v1 + 1, N + 1):
                    add_clause([-var_num(i, j, v1), -var_num(i, j, v2)])

    return clauses


def init_list_var(grille, n):
    N = n * n
    list_var = [None] * (N ** 3)
    for idx_case, val in enumerate(grille):
        if val != 0:
            for v in range(1, N + 1):
                list_var[idx_case * N + (v - 1)] = (v == val)
    return list_var
