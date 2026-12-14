import { clsx } from 'clsx';
import { Link, matchPath, NavLink } from 'react-router-dom';

import type { ProfileMenuUIProps } from './type';

import styles from './profile-menu.module.css';

const menuText = 'text text_type_main-medium pt-4 pb-4';

const getLinkClass = ({ isActive }: { isActive: boolean }): string =>
  clsx(menuText, styles.link, isActive && styles.link_active);

export const ProfileMenuUI = ({
  pathname,
  handleLogout,
  isLoading,
  errorText,
}: ProfileMenuUIProps): React.JSX.Element => {
  const isProfile = Boolean(matchPath('/profile', pathname));

  return (
    <>
      <Link
        to="/profile"
        className={getLinkClass({ isActive: isProfile })}
        aria-current={isProfile ? 'page' : undefined}
      >
        Профиль
      </Link>
      <NavLink to="/profile/orders" className={getLinkClass}>
        История заказов
      </NavLink>
      <button
        className={clsx(menuText, styles.button)}
        disabled={isLoading}
        onClick={handleLogout}
      >
        Выход
      </button>
      {errorText && (
        <p className="text text_type_main-default text_color_error">{errorText}</p>
      )}
      <p className="pt-20 text text_type_main-default text_color_inactive">
        {isProfile
          ? 'В этом разделе вы можете изменить свои персональные данные'
          : 'В этом разделе вы можете просмотреть свою историю заказов'}
      </p>
    </>
  );
};
