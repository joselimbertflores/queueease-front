import { Content } from 'pdfmake/interfaces';
import { convertImageABase64 } from './convert-image-base64.helper';

interface HeaderProps {
  title: string;
  date: string;
  code: string;
}
interface assignmentSheetProps {
  fullname: string;
  jobtitle?: string;
  login: string;
  password?: string;
}
export class PdfFormats {
  static async createAssignmentHeader({
    title,
    date,
    code,
  }: HeaderProps): Promise<Content> {
    const image = await convertImageABase64(
      '../../assets/img/institution/escudo-vertical-gams.jpeg'
    );
    return [
      {
        alignment: 'center',
        fontSize: 10,
        table: {
          heights: 10,
          widths: [70, 300, '*'],
          body: [
            [
              { rowSpan: 4, image: image, fit: [100, 70] },
              {
                rowSpan: 2,
                text: 'GOBIERNO ELECTRÓNICO',
              },
              code,
            ],
            ['', '', 'version 1'],
            [
              '',
              {
                rowSpan: 2,
                text: title,
              },
              `Aprobacion ${date}`,
            ],
            ['', '', 'pagina 1 de 1'],
          ],
        },
      },
      {
        text: `Fecha: ${new Date().toLocaleString()}`,
        marginTop: 20,
        style: 'header',
        alignment: 'right',
      },
    ];
  }

  static createAssignmentSheet({
    fullname,
    jobtitle,
    login,
    password,
  }: assignmentSheetProps): Content {
    return [
      {
        marginTop: 50,
        text: [
          'NOMBRE: ',
          {
            text: `${fullname}\n\n`.toUpperCase(),
            bold: false,
          },
          'CARGO: ',
          {
            text: `${jobtitle ?? 'SIN CARGO'}\n\n`,
            bold: false,
          },
        ],
        style: 'header',
        alignment: 'center',
        fontSize: 12,
      },
      {
        marginTop: 25,
        text: '\n\nCUENTA\n\n',
        style: 'header',
        alignment: 'center',
      },
      {
        text: [
          'Usuario: ',
          { text: `${login}\n\n`, bold: false },
          'Contraseña: ',
          { text: `${password ? password : '*********'}\n\n`, bold: false },
        ],
        style: 'header',
        alignment: 'center',
        fontSize: 12,
      },
      {
        text: '\n\nEs responsabilidad del usuario el uso de la cuenta asignada\n\n',
        style: 'header',
        alignment: 'center',
        fontSize: 10,
        marginBottom: 50,
      },
      {
        qr: `${fullname}`,
        alignment: 'right',
        fit: 100,
      },
      {
        marginTop: 20,
        columns: [
          {
            width: 90,
            text: '',
          },
          {
            width: '*',
            text: 'Sello y firma \n USUARIO',
            alignment: 'center',
          },
          {
            width: '*',
            text: 'Sello y firma \n ADMINISTRADOR',
            alignment: 'center',
          },
          {
            width: 90,
            text: '',
          },
        ],
      },
    ];
  }
}
