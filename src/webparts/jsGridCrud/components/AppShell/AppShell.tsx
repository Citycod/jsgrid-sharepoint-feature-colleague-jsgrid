import * as React from 'react';
import styles from './AppShell.module.scss';
import { IJsGridCrudProps } from '../IJsGridCrudProps';
import JsGridCrud from '../JsGridCrud';
import PettyCashApp from '../PettyCash/PettyCashApp';

export type AppView = 'ExpenseRegister' | 'PettyCash';

export const AppShell: React.FC<IJsGridCrudProps> = (props) => {
  const [currentView, setCurrentView] = React.useState<AppView>('ExpenseRegister');

  return (
    <div className={styles.appShell}>
      {/* Application Navigation */}
      <div className={styles.navBar}>
        <button
          className={`${styles.navButton} ${currentView === 'ExpenseRegister' ? styles.active : ''}`}
          onClick={() => setCurrentView('ExpenseRegister')}
          type="button"
        >
          Expense Register
        </button>
        <button
          className={`${styles.navButton} ${currentView === 'PettyCash' ? styles.active : ''}`}
          onClick={() => setCurrentView('PettyCash')}
          type="button"
        >
          Petty Cash System
        </button>
      </div>

      {/* Application Rendering */}
      <div>
        {currentView === 'ExpenseRegister' && <JsGridCrud {...props} />}
        {currentView === 'PettyCash' && <PettyCashApp {...props} />}
      </div>
    </div>
  );
};

export default AppShell;
