import { Injectable } from '@angular/core';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
pdfMake.vfs = pdfFonts.pdfMake.vfs;

import { reportWorkResponse, userResponse } from '../../infrastructure';
import { TDocumentDefinitions } from 'pdfmake/interfaces';
import { PdfFormats } from '../../helpers';

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  constructor() {}

  generateReportWork(fullname: string, data: reportWorkResponse[], date: Date) {
    const docDefinition: TDocumentDefinitions = {
      pageSize: 'LETTER',
      pageMargins: [30, 30, 30, 30],
      content: [
        {
          text: 'Reporte Trabajo',
          fontSize: 18,
          bold: true,
        },
        {
          text: fullname,
          fontSize: 14,
        },
        {
          margin: [0, 20, 0, 0],
          style: 'tableExample',
          table: {
            headerRows: 1,
            widths: ['*', '*', 50],
            body: [
              ['Servicio', 'Detalle', ''],
              ...data.flatMap((item) =>
                item.details.map((detail) => [
                  { sta: item.service, rowSpan: 3 },
                  's',
                  's',
                ])
              ),
            ],
          },
          layout: 'lightHorizontalLines',
        },
      ],
      header: {
        margin: [0, 10, 20, 0],
        alignment: 'right',
        text: date.toLocaleString(),
      },
    };
    pdfMake.createPdf(docDefinition).print();
  }

  async createAccountSheet(
    user: userResponse,
    login: string,
    password: string
  ) {
    const docDefinition: TDocumentDefinitions = {
      pageSize: 'LETTER',
      pageMargins: [40, 40, 40, 40],
      content: [
        await PdfFormats.createAssignmentHeader({
          title: 'ASIGNACION DE USUARIO DE SISTEMA DE COLAS',
          code: 'SF-000-74-RG26',
          date: '20/02/2020',
        }),
        PdfFormats.createAssignmentSheet({
          fullname: user.fullname,
          jobtitle: user.jobtitle,
          login: login,
          password: password,
        }),
      ],
    };
    pdfMake.createPdf(docDefinition).print();
  }
}
