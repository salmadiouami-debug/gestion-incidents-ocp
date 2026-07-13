import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [CommonModule, RouterLink], // ضروري نزيدو RouterLink هنا باش يخدم التنقل من هاد الصفحة لصفحات أخرى
  templateUrl: './connexion.component.html',
  styleUrls: ['./connexion.component.css']
})
export class ConnexionComponent {

  constructor() {}

  // دالة اختيار الفضاء (تقدري تستعمليها مستقبلاً لتوجيه المستخدم)
  selectSpace(space: string) {
    console.log(`Espace sélectionné : ${space}`);
    
    if (space === 'technicien') {
      // هنا تقدري تزيدي التوجيه لصفحة التقني مثلاً:
      // this.router.navigate(['/dashboard-technicien']);
    } else if (space === 'demandeur') {
      // توجيه لصفحة طالب الخدمة
    } else if (space === 'admin') {
      // توجيه لصفحة الأدمن
    }
  }
}