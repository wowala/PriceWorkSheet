import React, { useState, useEffect, useMemo } from 'react';
import Pagination from '@material-ui/lab/Pagination';
import { useTable } from 'react-table';
import UserService from '../../services/user-service';

function PaginatedEmpList(props) {
  const [tutorials, setTutorials] = useState([]);
  const [searchTitle, setSearchTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const pageSizes = [10, 50, 100];

  const onChangeSearchTitle = (e) => {
    const searchTitle = e.target.value;
    setSearchTitle(searchTitle);
  };

//   const getRequestParams = (searchTitle, page, pageSize) => {
//     let params = {};

//     if (searchTitle) {
//       params['title'] = searchTitle;
//     }

//     if (page) {
//       params['page'] = page - 1;
//     }

//     if (pageSize) {
//       params['size'] = pageSize;
//     }

//     return params;
//   };

//   const retrieveTutorials = () => {
//     // const params = getRequestParams(searchTitle, page, pageSize);

//     UserService.getPagedEmployees(page, pageSize)
//       .then((response) => {
//         const { tutorials, totalPages } = response.data;

//         setTutorials(tutorials);
//         setCount(totalPages);

//         console.log(response.data);
//       })
//       .catch((e) => {
//         console.log(e);
//       });
//   };
  
  const branchz = () => {
    setLoading(true);
    UserService.getPagedEmployees(page, pageSize)
      .then((response) => {
        const { content, totalPages } = response.data;
        setTutorials(content);
        setCount(totalPages);
        setLoading(false);
        console.log(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(branchz, [page, pageSize, searchTitle]);

//   const refreshList = () => {
//     retrieveTutorials();
//   };

  const findByTitle = () => {
    setPage(1);
    branchz();
  };

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handlePageSizeChange = (event) => {
    setPageSize(event.target.value);
    setPage(1);
  };


  const columns = useMemo(
    () => [
      {
        Header: 'Employee Number',
        accessor: 'employeeCode'
      },
      {
        Header: 'First Name',
        accessor: 'firstName'
      },
      {
        Header: 'Status',
        accessor: 'published',
        Cell: (props) => {
          return props.value ? 'Published' : 'Pending';
        }
      },
      {
        Header: 'Actions',
        accessor: 'actions',
        Cell: (props) => {
        //   const rowIdx = props.row.id;
          return (
            <div>
              {/* <span onClick={() => openTutorial(rowIdx)}>
                <i className="far fa-edit action mr-2"></i>
              </span>

              <span onClick={() => deleteTutorial(rowIdx)}>
                <i className="fas fa-trash action"></i>
              </span> */}
            </div>
          );
        }
      }
    ],
    []
  );

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } = useTable({
    columns,
    data: tutorials
  });

  return (
    <div className="list row">
      <div className="col-md-8">
        <div className="input-group mb-3">
          <input type="text" className="form-control" placeholder="Search by title" value={searchTitle} onChange={onChangeSearchTitle} />
          <div className="input-group-append">
            <button className="btn btn-outline-secondary" type="button" onClick={findByTitle}>
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="col-md-12 list">
        <div className="mt-3">
          {'Items per Page: '}
          <select onChange={handlePageSizeChange} value={pageSize}>
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

          <Pagination
            className="my-3"
            count={count}
            page={page}
            siblingCount={1}
            boundaryCount={1}
            variant="outlined"
            shape="rounded"
            onChange={handlePageChange}
          />
        </div>

        <table className="table table-striped table-bordered" {...getTableProps()}>
          <thead>
            {headerGroups.map((headerGroup) => (
              <tr {...headerGroup.getHeaderGroupProps()}>
                {headerGroup.headers.map((column) => (
                  <th {...column.getHeaderProps()}>{column.render('Header')}</th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody {...getTableBodyProps()}>
            {rows.map((row, i) => {
              prepareRow(row);
              return (
                <tr {...row.getRowProps()}>
                  {row.cells.map((cell) => {
                    return <td {...cell.getCellProps()}>{cell.render('Cell')}</td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaginatedEmpList;
