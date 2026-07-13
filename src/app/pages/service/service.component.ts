import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface ArchPoint {
  title: string;
  text: string;
}

interface TabData {
  id: string;
  tag: string;
  headline: string;
  description: string;
  color: string;
  bgColor: string;
  technologies: string[];
  points: ArchPoint[];
}

interface HardwareItem {
  name: string;
  model: string;
  category: string;
  description: string;
  image: string;
  specs: string[];
}

@Component({
  selector: 'app-service',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './service.component.html',
  styleUrls: ['./service.component.css']
})
export class ServiceComponent {
  activeTab = 'network';

  keyStats = [
    { label: 'Sites Interconnectés', value: '45+', icon: 'fas fa-network-wired', color: '#3b82f6', bgColor: '#eff6ff' },
    { label: 'Fibre Optique Déployée', value: '1,200 km', icon: 'fas fa-route', color: '#10b981', bgColor: '#ecfdf5' },
    { label: 'Data Centers Privés', value: '3 (Tier III)', icon: 'fas fa-server', color: '#8b5cf6', bgColor: '#f5f3ff' },
    { label: 'Équipements Actifs', value: '15,000+', icon: 'fas fa-microchip', color: '#f59e0b', bgColor: '#fffbeb' }
  ];

  tabs = [
    { id: 'network', title: 'Architecture WAN/LAN', icon: 'fas fa-project-diagram' },
    { id: 'datacenter', title: 'Data Centers & Cloud', icon: 'fas fa-hdd' },
    { id: 'security', title: 'Sécurité Périmétrique', icon: 'fas fa-shield-alt' },
    { id: 'monitoring', title: 'Supervision (NOC)', icon: 'fas fa-eye' }
  ];

  // NOUVEAU : Données de la galerie de matériels
  // Remplace les liens d'images d'exemple par tes vraies images dans assets/ (ex: 'assets/images/switch.jpg')
  hardwareList: HardwareItem[] = [
    {
      name: 'Routeurs de Backbone Core',
      model: 'Cisco Catalyst 9600 Series',
      category: 'Réseau / WAN',
      description: 'Commutateurs de cœur de réseau modulaires assurant le routage des flux de données massifs entre la direction et les terminaux.',
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=600&auto=format&fit=crop',
      specs: ['Slot 400G ready', 'Sécurité TrustSec', 'Haute résilience']
    },
    {
      name: 'Serveurs Blade Haute Densité',
      model: 'Dell PowerEdge MX7000',
      category: 'Data Center / Calcul',
      description: 'Châssis d\'infrastructure de calcul hyperconvergée hébergeant les environnements virtualisés et serveurs d\'applications métiers OCP.',
      image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=600&auto=format&fit=crop',
      specs: ['Processeurs Xeon', 'Architecture Modulaire', 'Stockage NVMe Redondé']
    },
    {
      name: 'Switchs Ethernet Durcis (OT)',
      model: 'Cisco Industrial Ethernet 3400',
      category: 'Réseau Industriel',
      description: 'Équipements durcis spécialement conçus pour résister à la poussière de phosphate et aux températures extrêmes des usines et mines.',
      // Gha tbedli ghir l-lien dyal l-image dyal les Switchs Ethernet Durcis b hada:
      image: 'commucateur.avif',
      specs: ['Boîtier IP30', 'Protocoles de sécurité OT', 'Résistance Chocs/Vibrations']
    },
    {
      name: 'Pare-feu Périmétrique NGFW',
      model: 'Fortinet FortiGate 2600F',
      category: 'Sécurité',
      description: 'Firewall de nouvelle génération protégeant les réseaux OCP contre les cyberattaques grâce à une inspection SSL ultra-rapide.',
      image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=600&auto=format&fit=crop',
      specs: ['Inspection SSL profonde', 'Protection IPS/Antivirus', 'Filtrage applicatif']
    }
  ];

  infraDetails: Record<string, TabData> = {
    network: {
      id: 'network',
      tag: 'Connectivité & Backbone',
      headline: 'Réseau Très Haut Débit & Maillage National',
      description: 'Liaison des sièges sociaux, des complexes chimiques (Jorf Lasfar, Safi) et des sites miniers (Khouribga, Gantour) à travers des liaisons SD-WAN redondées par fibre optique propriétaire.',
      color: '#3b82f6',
      bgColor: '#eff6ff',
      technologies: ['MPLS', 'SD-WAN', 'BGP', 'OSPF', 'Cisco Catalyst', 'Fibre Optique Monomode'],
      points: [
        { title: 'Topologie Hiérarchique', text: 'Modèle de cœur de réseau (Core), Distribution et Accès basé sur l\'écosystème Cisco pour une flexibilité maximale.' },
        { title: 'Haute Disponibilité', text: 'Protocoles de redondance de liens et d\'équipements pour assurer un basculement automatique sans coupure de production.' }
      ]
    },
    datacenter: {
      id: 'datacenter',
      tag: 'Calcul & Stockage',
      headline: 'Puissance Cloud Hybride de Nouvelle Génération',
      description: 'Hébergement hautement sécurisé des bases de données géologiques, industrielles et financières sur des infrastructures virtualisées distribuées et prêtes pour l\'IA.',
      color: '#8b5cf6',
      bgColor: '#f5f3ff',
      technologies: ['VMware vSphere', 'SAN/NAS storage', 'Kubernetes', 'Private Cloud', 'Hyperconvergence'],
      points: [
        { title: 'Data Centers Résilients', text: 'Salles serveurs certifiées conformes aux exigences de continuité de service strictes (Climatisation et alimentation redondées).' },
        { title: 'Sauvegarde Synchrone', text: 'Réplication en temps réel des données critiques entre les différents sites pour garantir zéro perte en cas de sinistre.' }
      ]
    },
    security: {
      id: 'security',
      tag: 'Cyber-Défense',
      headline: 'Protection Intégrale des Périmètres IT/OT',
      description: 'Filtrage avancé, isolation de zones et contrôle permanent des accès pour bloquer toute menace interne ou externe avant qu\'elle n\'atteigne l\'infrastructure.',
      color: '#10b981',
      bgColor: '#ecfdf5',
      technologies: ['Next-Gen Firewalls', 'Cisco ISE (AAA)', 'Segmentation IPSec', 'VPN SSL', 'EDR/SIEM'],
      points: [
        { title: 'Contrôle d\'Accès Réseau (AAA)', text: 'Chaque appareil connecté est identifié et profilé dynamiquement par Cisco ISE avant d\'obtenir ses droits réseaux.' },
        { title: 'Chiffrement de Bout en Bout', text: 'Sécurisation des flux inter-sites et des connexions distantes pour les collaborateurs via des tunnels chiffrés.' }
      ]
    },
    monitoring: {
      id: 'monitoring',
      tag: 'Contrôle Opérationnel',
      headline: 'Supervision Proactive au Cœur du NOC',
      description: 'Analyse télémétrique constante des performances du réseau global. Les équipes d\'ingénierie d\'OCP détectent et corrigent les anomalies de bande passante de manière proactive.',
      color: '#f59e0b',
      bgColor: '#fffbeb',
      technologies: ['Cisco DNA Center', 'Zabbix', 'Grafana', 'SNMP Traps', 'NetFlow Analysis'],
      points: [
        { title: 'Alerting Temps Réel', text: 'Notification immédiate en cas de perte de liaison ou de comportement anormal sur un équipement critique.' },
        { title: 'Analyse de Trafic', text: 'Cartographie précise de l\'utilisation de la bande passante pour optimiser le routage des applications métiers.' }
      ]
    }
  };

  getActiveTabData(): TabData | null {
    return this.infraDetails[this.activeTab] || null;
  }
}