// ==========================================
// AFFICHER LE PROFIL
// VERSION SUPABASE
// ==========================================

async function afficherProfil() {

    let supporterId =
        localStorage.getItem("supporterId");

    let pseudo = "Supporter";


    // ==========================================
    // RÉCUPÉRER LE SUPPORTER DEPUIS SUPABASE
    // ==========================================

    if (supporterId) {

        const resultat =
            await supabaseClient
                .from("supporters")
                .select("pseudo, avatar")
                .eq("supporter_id", supporterId)
                .maybeSingle();


        if (resultat.error) {

            console.error(
                "❌ Erreur chargement supporter :",
                resultat.error
            );

        } else if (resultat.data) {

            pseudo =
                resultat.data.pseudo || "Supporter";


            // Sauvegarder le pseudo localement
            localStorage.setItem(
                "pseudoActuel",
                pseudo
            );


            // Sauvegarder l'avatar localement
            if (resultat.data.avatar) {

                localStorage.setItem(
                    "avatarSupporter",
                    resultat.data.avatar
                );

            }


            console.log(
                "✅ Supporter chargé depuis Supabase :",
                pseudo
            );

        }

    }


    // ==========================================
    // CHARGER LES PRONOSTICS DEPUIS SUPABASE
    // ==========================================


    supabaseClient
        .from("pronostics")
        .select("*")

       .then(async function(resultat) {

            if (resultat.error) {

                throw resultat.error;

            }


            let pronostics =
                resultat.data || [];


            console.log(
                "✅ Pronostics du profil chargés depuis Supabase :",
                pronostics.length
            );


            // ==========================================
            // PRENDRE UNIQUEMENT MES PRONOSTICS
            // ==========================================

            let mesPronostics =
                pronostics.filter(function(p) {

                    return (
                        p.supporter_id === supporterId
                    );

                });


            // ==========================================
            // ANCIEN FORMAT SANS SUPPORTER ID
            // ==========================================

            if (
                mesPronostics.length === 0 &&
                pseudo !== "Supporter"
            ) {

                mesPronostics =
                    pronostics.filter(function(p) {

                        return (
                            p.joueur &&
                            p.joueur.toLowerCase() ===
                            pseudo.toLowerCase()
                        );

                    });

            }


            // ==========================================
            // CALCUL DES STATISTIQUES DU PROFIL
            // ==========================================

            let points = 0;

            let scoresExacts = 0;


            mesPronostics.forEach(function(p) {

                let score =
                    Number(p.score);

                if (Number.isNaN(score)) {
                    score = 0;
                }

                points += score;


                if (score === 3) {

                    scoresExacts++;

                }

            });


           // ==========================================
// POSITION DU SUPPORTER
// ==========================================

let position = "À venir";

const resultatClassement =
    await supabaseClient
        .rpc("classement_public");

if (resultatClassement.error) {

    console.error(
        "❌ Erreur récupération classement du profil :",
        resultatClassement.error
    );

} else {

    const classement =
        resultatClassement.data || [];

    let maPosition =
        classement.findIndex(function(joueur) {

            return (
                joueur.pseudo &&
                joueur.pseudo.toLowerCase() ===
                pseudo.toLowerCase()
            );

        });

    if (maPosition !== -1) {

        position =
            (maPosition + 1) +
            "e sur " +
            classement.length;

    }

    console.log(
        "🏆 Position du supporter :",
        position
    );

}


// ==========================================
// RÉCUPÉRER ET CALCULER MES XP
// ==========================================

const resultatXP = await supabaseClient
    .rpc("obtenir_mes_xp");

if (resultatXP.error) {

    console.error(
        "❌ Erreur récupération XP :",
        resultatXP.error
    );

} else {

    const totalXP = resultatXP.data || 0;

        // ==========================================
    // 🏅 AFFICHER LES BADGES DU SUPPORTER
    // ==========================================

    const listeBadges = document.getElementById("liste-badges");

    if (listeBadges) {

        const badges = [
            {
                nom: "🐣 Premier pas",
                description: "Réaliser son premier pronostic",
                obtenu: mesPronostics.length >= 1
            },
            {
                nom: "🎯 Fin tireur",
                description: "Réaliser 10 pronostics",
                obtenu: mesPronostics.length >= 10
            },
            {
                nom: "🔥 Régulier",
                description: "Réaliser 25 pronostics",
                obtenu: mesPronostics.length >= 25
            },
            {
                nom: "🏆 Centenaire",
                description: "Réaliser 100 pronostics",
                obtenu: mesPronostics.length >= 100
            },
            {
                nom: "⭐ Accumulateur",
                description: "Atteindre 500 XP",
                obtenu: totalXP >= 500
            }
        ];

        listeBadges.innerHTML = badges.map(function(badge) {

            const style = badge.obtenu
                ? "background:#fff3cd; border:2px solid #e0ad25; color:#222;"
                : "background:#eeeeee; border:2px solid #cccccc; color:#888; opacity:0.65;";

            return `
                <div style="
                    ${style}
                    padding:12px;
                    margin:10px 0;
                    border-radius:10px;
                ">
                    <strong>${badge.nom}</strong>
                   <p style="margin:5px 0; color:${badge.obtenu ? "#222" : "#666"} !important;">
                   ${badge.description}
                   </p>
                    <small>
                        ${badge.obtenu ? "✅ Badge obtenu !" : "🔒 Pas encore débloqué"}
                    </small>
                </div>
            `;

        }).join("");

    }

    // 100 XP par niveau
    const niveau = Math.floor(totalXP / 100) + 1;

    // Progression vers le niveau suivant
    const progression = totalXP % 100;

    const profilXP = document.getElementById("profil-xp");
    const profilNiveau = document.getElementById("profil-niveau");
    const profilTitre = document.getElementById("profil-titre");

let titreSupporter = "🐣 Rookie";

if (niveau >= 5) {
    titreSupporter = "🏆 Légende";
} else if (niveau === 4) {
    titreSupporter = "🔥 Passionné";
} else if (niveau === 3) {
    titreSupporter = "🎯 Expert";
} else if (niveau === 2) {
    titreSupporter = "🇧🇪 Supporter confirmé";
}

if (profilTitre) {
    profilTitre.innerText = titreSupporter;
}
    const progressionXP = document.getElementById("progression-xp");
    const texteProgressionXP = document.getElementById("texte-progression-xp");

    const prochainTitreXP = document.getElementById("prochain-titre-xp");

let objectifXP = "";

if (niveau === 1) {
    objectifXP = "🇧🇪 Prochain objectif : Supporter confirmé – 100 XP";
} else if (niveau === 2) {
    objectifXP = "🎯 Prochain objectif : Expert – 200 XP";
} else if (niveau === 3) {
    objectifXP = "🔥 Prochain objectif : Passionné – 300 XP";
} else if (niveau === 4) {
    objectifXP = "🏆 Prochain objectif : Légende – 400 XP";
} else {
    objectifXP = "👑 Tu as atteint le niveau Légende !";
}

if (prochainTitreXP) {
    prochainTitreXP.innerText = objectifXP;
}

    if (profilXP) {
        profilXP.innerText = totalXP;
    }

    if (profilNiveau) {
        profilNiveau.innerText = niveau;
    }

    if (progressionXP) {
        progressionXP.style.width = progression + "%";
    }

    if (texteProgressionXP) {
        texteProgressionXP.innerText =
            progression + " / 100 XP avant le niveau suivant";
    }

    console.log(
        "⭐ XP du supporter :",
        totalXP,
        "| Niveau :",
        niveau,
        "| Progression :",
        progression + "%"
    );

}



            // ==========================================
            // AFFICHAGE DU PROFIL
            // ==========================================

            let pseudoProfil =
                document.getElementById(
                    "pseudo-profil"
                );


            if (pseudoProfil) {

                pseudoProfil.innerText =
                    "👤 " + pseudo;

            }


            let profilPronostics =
                document.getElementById(
                    "profil-pronostics"
                );


            if (profilPronostics) {

                profilPronostics.innerText =
                    mesPronostics.length;

            }


            let profilExacts =
                document.getElementById(
                    "profil-exacts"
                );


            if (profilExacts) {

                profilExacts.innerText =
                    scoresExacts;

            }


            let profilPoints =
                document.getElementById(
                    "profil-points"
                );


            if (profilPoints) {

                profilPoints.innerText =
                    points;

            }


            let profilPosition =
                document.getElementById(
                    "profil-position"
                );


            if (profilPosition) {

                profilPosition.innerText =
                    position;

            }


            // ==========================================
            // MESSAGE
            // ==========================================

            let message =
                document.getElementById(
                    "message-profil"
                );


            if (message) {

                if (mesPronostics.length === 0) {

                    message.innerHTML =
                        "🇧🇪 Tu n'as pas encore réalisé de pronostic.<br>" +
                        "Va dans la page <b>Pronostics</b> pour participer !";

                } else {

                    message.innerHTML =
                        "🔥 Bravo <b>" +
                        pseudo +
                        "</b> !<br>" +
                        "Tu as déjà réalisé <b>" +
                        mesPronostics.length +
                        "</b> pronostic(s) et tu totalises <b>" +
                        points +
                        "</b> point(s).";

                }

            }


            // ==========================================
            // BADGE
            // ==========================================

            let badge =
                "🏅 Nouveau supporter";


            if (mesPronostics.length >= 50) {

                badge =
                    "👑 Légende des pronostics";

            } else if (mesPronostics.length >= 25) {

                badge =
                    "🥇 Expert des Diables Rouges";

            } else if (mesPronostics.length >= 10) {

                badge =
                    "🥈 Supporter fidèle";

            } else if (mesPronostics.length >= 5) {

                badge =
                    "🥉 Supporter débutant";

            }


            let badgeElt =
                document.getElementById(
                    "badge-supporter"
                );


            if (badgeElt) {

                badgeElt.innerText =
                    badge;


                if (mesPronostics.length >= 50) {

                    badgeElt.style.background =
                        "#e30613";

                    badgeElt.style.color =
                        "white";

                } else if (mesPronostics.length >= 25) {

                    badgeElt.style.background =
                        "#FFD700";

                    badgeElt.style.color =
                        "black";

                } else if (mesPronostics.length >= 10) {

                    badgeElt.style.background =
                        "#C0C0C0";

                    badgeElt.style.color =
                        "black";

                } else if (mesPronostics.length >= 5) {

                    badgeElt.style.background =
                        "#CD7F32";

                    badgeElt.style.color =
                        "white";

                } else {

                    badgeElt.style.background =
                        "#555";

                    badgeElt.style.color =
                        "white";

                }

            }


            // ==========================================
            // TABLEAU DE MES PRONOSTICS
            // ==========================================

           
let tableau = document.getElementById("mes-pronostics");

if (tableau) {
    const corpsTableau = tableau.querySelector("tbody") || tableau;
    corpsTableau.innerHTML = "";

    // Récupérer les résultats officiels depuis Supabase
    const resultatMatchs = await supabaseClient
        .from("matchs")
        .select("equipe1, equipe2, score1, score2, statut");

    if (resultatMatchs.error) {
        console.error(
            "Erreur lors du chargement des résultats officiels :",
            resultatMatchs.error
        );
    }

    const matchsOfficiels = resultatMatchs.data || [];

    mesPronostics.forEach(function(p) {
        const matchOfficiel = matchsOfficiels.find(function(m) {
            return (
                (m.equipe1 + " - " + m.equipe2) === p.match
            );
        });

        let resultatOfficiel = "⏳ En attente";

        if (
            matchOfficiel &&
            matchOfficiel.statut === "Terminé" &&
            matchOfficiel.score1 !== null &&
            matchOfficiel.score2 !== null
        ) {
            resultatOfficiel =
                matchOfficiel.score1 + " - " + matchOfficiel.score2;
        }

        const ligne = document.createElement("tr");

        const celluleMatch = document.createElement("td");
        celluleMatch.textContent = p.match || "-";

        const cellulePronostic = document.createElement("td");
        cellulePronostic.textContent = "⚽ " + (p.partition || "-");

        const celluleResultat = document.createElement("td");
        celluleResultat.textContent = resultatOfficiel;

        const cellulePoints = document.createElement("td");
        cellulePoints.textContent = "⭐ " + (p.score ?? 0);

        ligne.append(
            celluleMatch,
            cellulePronostic,
            celluleResultat,
            cellulePoints
        );

        corpsTableau.appendChild(ligne);
    });

    if (mesPronostics.length === 0) {
        const ligne = document.createElement("tr");
        const cellule = document.createElement("td");

        cellule.colSpan = 4;
        cellule.textContent = "Tu n'as pas encore de pronostics.";

        ligne.appendChild(cellule);
        corpsTableau.appendChild(ligne);
    }
}



            console.log(
                "✅ Profil affiché depuis Supabase"
            );

        })

        .catch(function(erreur) {

            console.error(
                "❌ Impossible de charger le profil :",
                erreur
            );

        });

}


// ==========================================
// LANCER LE PROFIL
// ==========================================

window.addEventListener(
    "load",
    function() {

        afficherProfil();

    }
);

// ==========================================
// CHOIX DE L'AVATAR DU SUPPORTER
// ==========================================

function initialiserAvatars() {

    const avatars =
        document.querySelectorAll(".avatar-choix");

    const avatarProfil =
        document.getElementById("avatar-profil");

    const avatarSelectionne =
        document.getElementById("avatar-selectionne");


    if (!avatars.length || !avatarProfil) {
        return;
    }


    // ==========================================
    // CHARGER L'AVATAR DÉJÀ CHOISI
    // ==========================================

    const avatarSauvegarde =
        localStorage.getItem("avatarSupporter");


    if (avatarSauvegarde) {

        avatarProfil.src =
            "images/avatars/" + avatarSauvegarde;


        // Afficher la sélection dans la galerie
        avatars.forEach(function(avatar) {

            if (
                avatar.dataset.avatar ===
                avatarSauvegarde
            ) {

                avatar.classList.add(
                    "avatar-selectionne"
                );

            }

        });

    }


    // ==========================================
    // CLIQUER SUR UN AVATAR
    // ==========================================

    avatars.forEach(function(avatar) {

        avatar.addEventListener(
            "click",
            function() {


                const choix =
                    avatar.dataset.avatar;


                // Retirer la sélection précédente
                avatars.forEach(function(a) {

                    a.classList.remove(
                        "avatar-selectionne"
                    );

                });


                // Ajouter la sélection au nouvel avatar
                avatar.classList.add(
                    "avatar-selectionne"
                );


                // Afficher l'avatar choisi
                avatarProfil.src =
                    "images/avatars/" + choix;


                // Sauvegarder le choix
                localStorage.setItem(
                    "avatarSupporter",
                    choix
                );

                // ==========================================
// SAUVEGARDER L'AVATAR DANS SUPABASE
// ==========================================

let supporterId =
    localStorage.getItem("supporterId");

let pseudo =
    localStorage.getItem("pseudoActuel") || "Supporter";

if (supporterId) {

    // ==========================================
    // CHERCHER LE SUPPORTER
    // ==========================================

    supabaseClient
        .from("supporters")
        .select("supporter_id")
        .eq("supporter_id", supporterId)
        .maybeSingle()

        .then(function(resultat) {

            if (resultat.error) {

                console.error(
                    "❌ Erreur recherche supporter :",
                    resultat.error
                );

                return;
            }

            // ==========================================
            // SUPPORTER EXISTANT → MODIFIER
            // ==========================================

            if (resultat.data) {

                return supabaseClient
                    .from("supporters")
                    .update({
                     avatar: choix
                    })
                    .eq(
                        "supporter_id",
                        supporterId
                    );

            }

            // ==========================================
            // NOUVEAU SUPPORTER → CRÉER
            // ==========================================

            return supabaseClient
                .from("supporters")
                .insert({
                    supporter_id: supporterId,
                    pseudo: pseudo,
                    avatar: choix
                });

        })

        .then(function(resultat) {

            if (!resultat) {
                return;
            }

            if (resultat.error) {

                console.error(
                    "❌ Erreur sauvegarde avatar Supabase :",
                    resultat.error
                );

                return;
            }

            console.log(
                "✅ Avatar sauvegardé dans Supabase !"
            );

        })

        .catch(function(erreur) {

            console.error(
                "❌ Erreur complète sauvegarde avatar :",
                erreur
            );

        });

}


                // Afficher le message
               if (avatarSelectionne) {

    avatarSelectionne.innerText =
        "🇧🇪 Ton avatar de supporter est sélectionné !";

}


                console.log(
                    "✅ Avatar choisi :",
                    choix
                );

            }
        );

    });

}


// Lancer le système d'avatars
window.addEventListener(
    "load",
    function() {

        initialiserAvatars();

    }
);

// ==========================================
// CHARGER LE PROFIL DEPUIS SUPABASE
// ==========================================

async function chargerProfilSupporter() {

    // ==========================================
    // RÉCUPÉRER L'UTILISATEUR AUTH SUPABASE
    // ==========================================

    const {
        data: { user },
        error: authError
    } = await supabaseClient.auth.getUser();


    if (authError) {

        console.error(
            "❌ Erreur récupération utilisateur Auth :",
            authError
        );

        return;
    }


    if (!user) {

        console.log(
            "ℹ️ Aucun utilisateur Auth connecté."
        );

        return;
    }


    // ==========================================
    // UUID AUTH DU SUPPORTER
    // ==========================================

    const supporterId =
        user.id;


    console.log(
        "🆔 UUID Auth du profil :",
        supporterId
    );


    // ==========================================
    // RECHERCHER LE PROFIL SUPPORTER
    // ==========================================

    const resultat =
        await supabaseClient
            .from("supporters")
            .select("pseudo, avatar")
            .eq("supporter_id", supporterId)
            .maybeSingle();


    if (resultat.error) {

        console.error(
            "❌ Impossible de charger le supporter :",
            resultat.error
        );

        return;
    }


    if (!resultat.data) {

        console.log(
            "ℹ️ Aucun profil supporter trouvé."
        );

        return;
    }


    const supporter =
        resultat.data;


    // ==========================================
    // RÉCUPÉRER LE PSEUDO
    // ==========================================

    if (supporter.pseudo) {

        localStorage.setItem(
            "pseudoActuel",
            supporter.pseudo
        );


        const pseudoProfil =
            document.getElementById(
                "pseudo-profil"
            );


        if (pseudoProfil) {

            pseudoProfil.innerText =
                "👤 " + supporter.pseudo;

        }

    }


    // ==========================================
    // RÉCUPÉRER L'AVATAR
    // ==========================================

    if (supporter.avatar) {

        localStorage.setItem(
            "avatarSupporter",
            supporter.avatar
        );


        const avatarProfil =
            document.getElementById(
                "avatar-profil"
            );


        if (avatarProfil) {

            avatarProfil.src =
                "images/avatars/" +
                supporter.avatar;

        }

    }


    // ==========================================
    // MÉMORISER L'UUID AUTH
    // ==========================================

    localStorage.setItem(
        "supporterId",
        supporterId
    );


    console.log(
        "✅ Profil supporter chargé depuis Supabase :",
        supporter
    );

}


// ==========================================
// LANCER LE CHARGEMENT DU PROFIL
// ==========================================

window.addEventListener(
    "load",
    function() {

        chargerProfilSupporter();

    }
);

// ==========================================
// ENREGISTRER LE PSEUDO DU SUPPORTER
// ==========================================

const boutonModifierPseudo =
    document.getElementById("modifier-pseudo");

if (boutonModifierPseudo) {

    boutonModifierPseudo.addEventListener(
        "click",
        async function() {

            const pseudoInput =
                document.getElementById("pseudo-supporter");

            const pseudo =
                pseudoInput
                    ? pseudoInput.value.trim()
                    : "";

            const supporterId =
                localStorage.getItem("supporterId");

            if (!pseudo) {

                alert(
                    "⚠️ Veuillez entrer un pseudo."
                );

                return;

            }

            if (!supporterId) {

                alert(
                    "⚠️ Vous devez être connecté pour enregistrer votre pseudo."
                );

                return;

            }

            const resultat =
                await supabaseClient
                    .from("supporters")
                    .update({
                        pseudo: pseudo
                    })
                    .eq(
                        "supporter_id",
                        supporterId
                    );

            if (resultat.error) {

                console.error(
                    "❌ Erreur enregistrement pseudo :",
                    resultat.error
                );

                alert(
                    "❌ Impossible d'enregistrer le pseudo."
                );

                return;

            }

            localStorage.setItem(
                "pseudoActuel",
                pseudo
            );

            const pseudoProfil =
                document.getElementById(
                    "pseudo-profil"
                );

            if (pseudoProfil) {

                pseudoProfil.innerText =
                    "👤 " + pseudo;

            }

            alert(
                "✅ Ton pseudo a bien été enregistré !"
            );

            console.log(
                "✅ Pseudo sauvegardé dans Supabase :",
                pseudo
            );

        }
    );

}