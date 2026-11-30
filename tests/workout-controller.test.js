import { afterEach, describe, expect, it, vi } from 'vitest';
import Workout from '../src/modules/workout/workoutModel.js';
import { createWorkout } from '../src/modules/workout/workoutController.js';

const makeRequest = (title) => ({
  body: { title },
  session: { user: { id: 1 } },
  flash: vi.fn(),
});

const makeResponse = () => ({
  redirect: vi.fn(),
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createWorkout', () => {
  it.each(['', '   ', '\t\n'])(
    'recusa título vazio ou composto por espaços (%j)',
    async (title) => {
      const createSpy = vi.spyOn(Workout, 'create').mockResolvedValue({});
      const req = makeRequest(title);
      const res = makeResponse();

      await createWorkout(req, res);

      expect(createSpy).not.toHaveBeenCalled();
      expect(req.flash).toHaveBeenCalledWith(
        'error',
        'O título do treino é obrigatório.',
      );
      expect(res.redirect).toHaveBeenCalledWith('/workouts/create');
    },
  );

  it('aceita título válido e remove espaços nas extremidades', async () => {
    const createSpy = vi.spyOn(Workout, 'create').mockResolvedValue({});
    const req = makeRequest('  Treino de força  ');
    const res = makeResponse();

    await createWorkout(req, res);

    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Treino de força' }),
    );
    expect(res.redirect).toHaveBeenCalledWith('/feed');
  });
});
