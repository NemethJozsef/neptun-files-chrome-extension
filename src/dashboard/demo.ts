import type { CourseTree } from "../shared/types";

export const demoTree: CourseTree = {
  loadedAt: "2026-11-28T10:15:00.000Z",
  partialErrors: 0,
  courses: [
    {
      virtualSpaceId: "demo-info-ea",
      fullName: "Informatika alapjai (B-INFOAP, INFOAP-T-EA01, 2026/27/1)",
      subjectName: "Informatika alapjai",
      subjectCode: "B-INFOAP",
      courseCode: "INFOAP-T-EA01",
      term: "2026/27/1",
      folders: [
        {
          id: "demo-folder-theory",
          name: "Informatika alapjai elmélet",
          sizeKb: 18560,
          lastModified: "2026-09-28T05:40:47",
          description: "",
          files: [
            { id: "demo-1", name: "00_02_Tablazatkezeles_Pivot_Table_elmelet.pdf", sizeKb: 240, uploadDate: "2026-09-28T05:40:47", downloadCounter: 592, description: "" },
            { id: "demo-2", name: "1_01_Operacios_rendszerek_es_halozati_alapok.pdf", sizeKb: 529, uploadDate: "2024-09-12T14:25:51", downloadCounter: 5581, description: "" },
            { id: "demo-3", name: "1_01_Operacios_rendszerek_halozati_alapok_elmelet.pdf", sizeKb: 2025, uploadDate: "2024-09-12T14:26:05", downloadCounter: 5302, description: "" },
            { id: "demo-4", name: "1_00_Informatikai alapok.pdf", sizeKb: 1045, uploadDate: "2024-09-21T12:21:06", downloadCounter: 4787, description: "" },
            { id: "demo-5", name: "1_03_Algoritmusok es adatszerkezetek alapjai elmelet.pdf", sizeKb: 641, uploadDate: "2024-04-04T11:59:07", downloadCounter: 5063, description: "" }
          ]
        },
        { id: "demo-folder-video", name: "Informatika alapjai konzultáció videói 2026", sizeKb: 3742396, lastModified: "2026-10-30T15:01:01", description: "", files: [] }
      ]
    },
    {
      virtualSpaceId: "demo-info-gy",
      fullName: "Informatika alapjai (B-INFOAP, INFOAP-T-GY01, 2026/27/1)",
      subjectName: "Informatika alapjai",
      subjectCode: "B-INFOAP",
      courseCode: "INFOAP-T-GY01",
      term: "2026/27/1",
      folders: []
    },
    {
      virtualSpaceId: "demo-prog-la",
      fullName: "Programozási alapok (B-PROGAL, PROGAL-T-LA01, 2026/27/1)",
      subjectName: "Programozási alapok",
      subjectCode: "B-PROGAL",
      courseCode: "PROGAL-T-LA01",
      term: "2026/27/1",
      folders: [
        { id: "demo-python", name: "Python gyakorlatok", sizeKb: 830, lastModified: "2026-10-12T08:00:00", description: "", files: [] }
      ]
    },
    {
      virtualSpaceId: "demo-ipar-la",
      fullName: "Ipar 4.0 technológiák (B-IPAR4T, IPAR40-T-LA80, 2026/27/1)",
      subjectName: "Ipar 4.0 technológiák",
      subjectCode: "B-IPAR4T",
      courseCode: "IPAR40-T-LA80",
      term: "2026/27/1",
      folders: []
    },
    {
      virtualSpaceId: "demo-kozg-gy",
      fullName: "Közgazdaságtan alapjai (B-KOZGAL, KOZGAL-T-GY01, 2026/27/1)",
      subjectName: "Közgazdaságtan alapjai",
      subjectCode: "B-KOZGAL",
      courseCode: "KOZGAL-T-GY01",
      term: "2026/27/1",
      folders: []
    },
    {
      virtualSpaceId: "demo-mate-gy",
      fullName: "Matematika (B-MATEMA, MATEMA-T-GY01, 2026/27/1)",
      subjectName: "Matematika",
      subjectCode: "B-MATEMA",
      courseCode: "MATEMA-T-GY01",
      term: "2026/27/1",
      folders: []
    },
    {
      virtualSpaceId: "demo-komp-ea",
      fullName: "Személyes kompetencia és kommunikáció fejlesztése (B-KOMPFE, KOMPFE-T-EA01, 2026/27/1)",
      subjectName: "Személyes kompetencia és kommunikáció fejlesztése",
      subjectCode: "B-KOMPFE",
      courseCode: "KOMPFE-T-EA01",
      term: "2026/27/1",
      folders: []
    },
    {
      virtualSpaceId: "demo-public",
      fullName: "GDE Nyilvános tér",
      subjectName: "GDE Nyilvános tér",
      subjectCode: "Egyéb",
      courseCode: "Egyéb",
      term: "Egyéb közösségi terek",
      folders: []
    }
  ]
};
