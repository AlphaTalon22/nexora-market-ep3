import { Component, OnInit } from '@angular/core';
import { KafkaAdminService } from '../../core/services/kafka-admin.service';
import { ClusterInfo, TopicoKafka, ConsumerGroupKafka } from '../../core/models/kafka-admin';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-kafka',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-kafka.component.html',
  styleUrl: './admin-kafka.component.css',
})
export class AdminKafkaComponent implements OnInit {
  cluster$: any;
  topicos$: any;
  grupos$: any;

  constructor(private kafkaSvc: KafkaAdminService) {}

  ngOnInit(): void {
    this.cluster$ = this.kafkaSvc.cluster();
    this.topicos$ = this.kafkaSvc.listarTopicos();
    this.grupos$ = this.kafkaSvc.consumerGroups();
  }
}