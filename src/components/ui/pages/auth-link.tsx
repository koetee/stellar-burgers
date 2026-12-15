import { Link, useLocation } from 'react-router-dom';

import type { RouteState } from '@components/app/type';
import type { LinkProps } from 'react-router-dom';

export const AuthLink = ({ children, ...props }: LinkProps): React.JSX.Element => {
  const state = useLocation().state as RouteState | null;

  return (
    <Link {...props} state={state}>
      {children}
    </Link>
  );
};
