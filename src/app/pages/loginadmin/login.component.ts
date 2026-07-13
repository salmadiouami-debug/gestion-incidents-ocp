import { Component, OnInit } from '@angular/core'; // 🎯 زدنا OnInit
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router'; // 🎯 ضروري تزيدي ActivatedRoute هنا
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, HttpClientModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit { // 🎯 تفعيل الـ OnInit
  matricule = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  // 🎯 المتغير اللي غايتحكم ف الـ الصورة ديناميكياً (التصويرة الافتراضية هي ديال OCP)
  currentPanelImage = 'assets/ocp_general.jpg';

  // 🎯 حقن الـ ActivatedRoute ف الـ Constructor
  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    // 🎯 هنا كنقراو الـ Parameter اللي جاي من الصفحة الأولى ويتبدل ف البلاصة
    this.route.queryParams.subscribe(params => {
      const space = params['space'];

      if (space === 'technicien') {
        this.currentPanelImage = 't1.jpg'; // 📸 تصويرة خاصة بالتقنيين
      } else if (space === 'demandeur') {
        this.currentPanelImage = 'd1.png'; // 📸 تصويرة خاصة بالموظفين/المكاتب
      } else {
        this.currentPanelImage = 'admin.png'; // 📸 تصويرة المقر للأدمن أو عامة
      }
    });
  }

  onLogin() {
    this.errorMessage = '';
    this.isLoading = true;
    const apiUrl = 'http://localhost/ocp-backend/login.php';

    this.http.post(apiUrl, { matricule: this.matricule, password: this.password }).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        localStorage.setItem('user', JSON.stringify(response.user));

        if (response.user.role === 'admin') {
          this.router.navigate(['/admin/dashboard']);
        } else if (response.user.role === 'technicien') {
          this.router.navigate(['/technicien/dashboard']);
        } else if (response.user.role === 'demandeur') {
          this.router.navigate(['/demandeur/dashboard']);
        }
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 0) {
          this.errorMessage = 'Serveur non disponible. Vérifiez que XAMPP est démarré.';
        } else {
          this.errorMessage = err.error?.message || 'Matricule ou mot de passe incorrect.';
        }
      }
    });
  }
}