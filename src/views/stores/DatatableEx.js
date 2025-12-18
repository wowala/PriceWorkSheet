import React from "react";
import { Button } from "react-bootstrap";
import DataTable from "react-data-table-component";

const DatatableEx = (props) => {
  function convertArrayOfObjectsToCSV(array) {
    let result;

    const columnDelimiter = ",";
    const lineDelimiter = "\n";
    const keys = Object.keys(array[0]);

    result = "";
    result += keys.join(columnDelimiter);
    result += lineDelimiter;

    array.forEach((item) => {
      let ctr = 0;
      keys.forEach((key) => {
        if (ctr > 0) result += columnDelimiter;

        result += item[key];

        ctr++;
      });
      result += lineDelimiter;
    });

    return result;
  }

  function downloadCSV(array) {
    const link = document.createElement("a");
    let csv = convertArrayOfObjectsToCSV(array);
    if (csv == null) return;

    const filename = "export.csv";

    if (!csv.match(/^data:text\/csv/i)) {
      csv = `data:text/csv;charset=utf-8,${csv}`;
    }

    link.setAttribute("href", encodeURI(csv));
    link.setAttribute("download", filename);
    link.click();
  }


  return (
    <DataTable
      title="Movie List"
      columns={props.columns}
      data={props.data}
      subHeader
      subHeaderComponent={
                        <Button
                          style={{
                            backgroundColor: "#1a6deb",
                            color: "white",
                            fontSize: "12px",
                            borderRadius: "14px",
                            width: "120px",
                          }}
                          variant="primary"
                          className="form form-control form-control-sm btn-sm btn-round"
                          onClick={(e) => downloadCSV(props.data)}
                        >
                          EXPORT PDF
                        </Button>
      }
    />
  );
};

export default DatatableEx;
