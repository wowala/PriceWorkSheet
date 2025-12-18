import React from 'react';
import { useParams } from 'react-router-dom';
import DocViewer, { DocViewerRenderers } from '@cyntler/react-doc-viewer';
import '../../views/pdfviewer/pdf.css';

const PdfViewer1 = () => {
  const { id } = useParams();
  const docs = [
   id ?
    { uri: require(`../../assets/Files/${id}.pdf`) } :
    { uri: require('../../assets/Files/HOSP351.pdf') }
  ];

  return (
    <div className="bac Example__container Example__container__document">
      <DocViewer documents={docs} pluginRenderers={DocViewerRenderers} />
    </div>
  );
};

export default PdfViewer1;
