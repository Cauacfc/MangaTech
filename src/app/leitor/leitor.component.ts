import { Component, OnInit }        from '@angular/core';
import { CommonModule }              from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-leitor',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './leitor.component.html',
  styleUrl:    './leitor.component.css'
})
export class LeitorComponent implements OnInit {
  tituloManga = '';
  pdfSrc!: SafeResourceUrl;
  pdfRaw = 'assets/manga.pdf';

  constructor(
    private route:     ActivatedRoute,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.tituloManga = this.route.snapshot.queryParams['titulo'] || 'Mangá';
    this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfRaw);
  }
}
