import { describe, expect, it } from 'vitest';
import { authenticatedLandingRoute, authenticatedProfileRole, profileEntryRoute } from './profile-routing';

describe('authenticated profile entry',()=>{
  it('resolves the student profile only from a student membership',()=>{\n    expect(authenticatedProfileRole('student')).toBe('student');\n    expect(authenticatedProfileRole('teacher')).toBe('teacher');\n    expect(authenticatedProfileRole('admin')).toBeNull();\n  });\n  it('routes a signed-in student to the student-owned profile route',()=>{
    expect(profileEntryRoute('ready','student')).toBe('?profile');
    expect(authenticatedLandingRoute('student')).toBe('?profile');
  });
  it('routes a signed-in teacher to the teacher-owned profile route',()=>{
    expect(profileEntryRoute('ready','teacher')).toBe('?profile');
    expect(authenticatedLandingRoute('teacher')).toBe('?profile');
  });
  it('does not open a profile while identity is loading',()=>{
    expect(profileEntryRoute('loading',null)).toBeNull();
  });
  it('sends signed-out or invalid sessions to login',()=>{
    expect(profileEntryRoute('signed-out',null)).toBe('?login');
    expect(profileEntryRoute('unavailable',null)).toBe('?login');
  });
  it('sends other authenticated roles to the safe account fallback',()=>{
    for(const role of ['owner','admin','assistant','guardian','unknown']) {
      expect(profileEntryRoute('ready',role)).toBe('?account');
    }
  });
  it('keeps administrator and guardian landing routes unchanged',()=>{
    expect(authenticatedLandingRoute('admin')).toBe('?admin-operations');
    expect(authenticatedLandingRoute('guardian')).toBe('?guardian');
  });
});
