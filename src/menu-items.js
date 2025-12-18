const menuItems = {

  items: [
    {
      id: '1',
      title: 'SALES',
      type: 'group',
      icon: 'icon-navigation',
      children: [
        {
          id: '1',
          title: 'Dashboard',
          type: 'item',
          icon: 'feather icon-home',
          url: '/app/dashboard/analytics',
          breadcrumbs: false
        },
        {
          id: '2',
          title: 'Shop Sales',
          type: 'collapse',
          icon: 'feather icon-shopping-cart',
          children: [
            {
              id: '2.1',
              title: 'New Sales',
              type: 'item',
              url: '/hr/select-shop',
              breadcrumbs: false
            },
            {
              id: '2.2',
              title: 'Process Sales',
              type: 'item',
              url: '/hr/view-sales',
              breadcrumbs: false
            },
            {
              id: '2.3',
              title: 'View Sales',
              type: 'collapse',
              children: [
                {
                  id: '2.3.1',
                  title: 'By Sale Date',
                  type: 'item',
                  url: '/hr/sales-date',
                  breadcrumbs: false
                },
                {
                  id: '2.3.2',
                  title: 'By Shop',
                  type: 'item',
                  url: '/hr/sales-shop',
                  breadcrumbs: false
                },
              ]
            },
            {
              id: '2.4',
              title: 'Post Approval Changes',
              type: 'item',
              url: '/hr/postapproval-changes',
              breadcrumbs: false
            },
            {
              id: '2.5',
              title: 'Admin Reports',
              type: 'collapse',
              children: [
                {
                  id: '2.5.1',
                  title: 'By Dale of Sale',
                  type: 'item',
                  url: '/hr/admin-datesales',
                  breadcrumbs: false
                },
                {
                  id: '2.5.2',
                  title: 'Sale By Shop',
                  type: 'item',
                  url: '/hr/admin-shopsales',
                  breadcrumbs: false
                },
                
               
              ]
            },
           
          ]
        },  
        {
          id: '3',
          title: 'Stock Quotations',
          type: 'collapse',
          icon: 'feather icon-check-square',
          children: [
            {
              id: '3.1',
              title: 'New Single Stocks',
              type: 'item',
              url: '/quote/single-quote',
              breadcrumbs: false
            },
            {
              id: '3.2',
              title: 'New Combined Stocks',
              type: 'item',
              url: '/quote/combined-quote',
              breadcrumbs: false
            },
            {
              id: '3.3',
              title: 'None Stock Quote',
              type: 'item',
              url: '/quote/none-stock-quote',
              breadcrumbs: false
            },
            {
              id: '3.4',
              title: 'View Past Single',
              type: 'item',
              url: '/quote/viewsingle-quotations',
              breadcrumbs: false
            },
              
            {
              id: '3.5',
              title: 'View Past Combined',
              type: 'item',
              url: '/quote/viewCombined-quotations',
              breadcrumbs: false
            },
            {
              id: '3.6',
              title: 'Settings',
              type: 'collapse',
              children: [
                {
                  id: '3.6.1',
                  title: 'General Settings',
                  type: 'item',
                  url: '/settings/general-settings',
                  breadcrumbs: false
                },
                {
                  id: '3.6.2',
                  title: 'Tariff Settings',
                  type: 'item',
                  url: '/settings/tariff-settings',
                  breadcrumbs: false
                },
    
                {
                  id: '3.6.3',
                  title: 'Hire-Purchase Settings',
                  type: 'item',
                  url: '/settings/hp-settings',
                  breadcrumbs: false
                },
                  
                {
                  id: '3.6.4',
                  title: 'Supplier Settings',
                  type: 'item',
                  url: '/settings/supplier-settings',
                  breadcrumbs: false
                },
                {
                  id: '3.6.5',
                  title: 'Stock Management',
                  type: 'item',
                  url: '/settings/stock-management',
                  breadcrumbs: false
                },
                {
                  id: '3.6.6',
                  title: 'Update Price List',
                  type: 'item',
                  url: '/settings/catalog-settings',
                  breadcrumbs: false
                },
               
              ]
            },
            {
              id: '3.7',
              title: 'Reports',
              type: 'item',
              url: '/quote/reports',
              breadcrumbs: false
            },
            {
              id: '3.8',
              title: 'Admin Settings',
              type: 'item',
              // icon: 'feather icon-check-square',
              url: '/quote/comp-dash',
              breadcrumbs: false
    
            },
          ]
        }
      ]
    }
  ]
};

export default menuItems;
