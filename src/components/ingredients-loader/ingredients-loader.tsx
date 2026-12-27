import { selectIngredientsState } from '@slices/ingredients';
import { Preloader } from '@ui';
import { clsx } from 'clsx';

import { useSelector } from '@services/store';

import styles from './ingredients-loader.module.css';

export const IngredientsLoader = ({
  children,
}: {
  children: React.JSX.Element;
}): React.JSX.Element => {
  const { ingredients, isLoading, error } = useSelector(selectIngredientsState);

  if (!isLoading && !error && ingredients.length) return children;

  const reason = error?.message ? `: ${error.message}` : '.';

  return isLoading ? (
    <Preloader />
  ) : (
    <p className={clsx(styles.message, 'text text_type_main-medium')}>
      {error ? `Не удалось загрузить ингредиенты${reason}` : 'Нет ингредиентов'}
    </p>
  );
};
