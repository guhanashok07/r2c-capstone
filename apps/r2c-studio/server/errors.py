"""Errors the API turns into plain messages for the person. Anything else is a 500."""


class Invalid(Exception):
    """The request cannot be done as asked (400)."""


class Forbidden(Exception):
    """The person may not do this (403)."""


class NotFound(Exception):
    """No such thing, or none this person can see (404)."""
