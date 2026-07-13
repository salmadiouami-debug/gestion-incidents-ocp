import { Routes } from '@angular/router';
import { AccueilComponent } from './pages/accueil/accueil.component';
import { HistoryComponent } from './pages/history/history.component';
import { AssistantIaComponent } from './pages/assistant-ia/assistant-ia.component';
import { ConnexionComponent } from './pages/connexion/connexion.component';
import { StatisticsComponent } from './pages/statistics/statistics.component';
import { LoginComponent } from './pages/loginadmin/login.component';
import { NotificationsComponent } from './pages/admin/notifications/notifications.component';
import { DashboardComponent as AdminDashboardComponent } from './pages/admin/dashboard/dashboard.component';
import { EquipementsComponent } from './pages/admin/equipements/equipements.component';
import { IntervComponent } from './pages/admin/interv/interv.component';
import { ServiceComponent } from './pages/service/service.component';
import { UtilisateursComponent } from './pages/admin/utilisateurs/utilisateurs.component';
import { CalendrierComponent } from './pages/admin/calendrier/calendrier.component';
import { TicketsComponent } from './pages/admin/tickets/tickets.component';

import { DashboardComponent as TechDashboardComponent } from './pages/technicien/dashboard/dashboard.component';
import { InterventionsComponent } from './pages/technicien/interventions/interventions.component';

import { DashboardComponent as DemDashboardComponent } from './pages/demandeur/dashboard/dashboard.component';
import { IncidentsComponent } from './pages/demandeur/incidents/incidents.component';

export const routes: Routes = [
  { path: '', component: AccueilComponent },
  { path: 'histoire', component: HistoryComponent },
  { path: 'assistant-ia', component: AssistantIaComponent },
  { path: 'connexion', component: ConnexionComponent },
  { path: 'login', component: LoginComponent },
  { path: 'stats', component: StatisticsComponent },
  { path: 'service', component: ServiceComponent },
  // ADMIN ROUTES
  { path: 'admin/dashboard', component: AdminDashboardComponent },
  { path: 'admin/notifications', component: NotificationsComponent },
  { path: 'admin/equipements', component: EquipementsComponent },
  { path: 'admin/interventions', component: IntervComponent },
  { path: 'admin/utilisateurs', component: UtilisateursComponent },
  { path: 'admin/calendrier', component: CalendrierComponent },
  { path: 'admin/tickets', component: TicketsComponent },

  // TECHNICIEN ROUTES
  { path: 'technicien/dashboard', component: TechDashboardComponent },
  { path: 'technicien/interventions', component: InterventionsComponent },

  // DEMANDEUR ROUTES
  { path: 'demandeur/dashboard', component: DemDashboardComponent },
  { path: 'demandeur/incidents', component: IncidentsComponent },

  { path: '**', redirectTo: '' }
];